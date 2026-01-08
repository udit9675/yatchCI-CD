const { sequelize, Users, Locations,Roles } = require("../models");
import { Op } from "sequelize";
import PasswordHashing from "../utlis/password-hashing";
import logger from "../config/winston";
import { createAccesstoken } from "../utlis/jwt";
import Mail from "../services/mail";
import sendMail from "../services/send-mail";
import {generateID} from "../utlis/generate-id";
import moment from "moment";


//>>>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF USER<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<



//==============================>User Me Api<==================================
export async function checkUserStatus(req, res, next) {
  try {
    const userStored = await Users.findOne({
      where: {
        id: req.user.id,
      },
      include: [
        {
          model: Roles,
          attributes: ["id", "departmentID", "roleName", "accessIDs"],
        },
      ],
    });
    
    if (!userStored) {
      return res
        .status(404)
        .send({ status: "error", message: res.__("noUser") });
    }

    if (!userStored.emailVarified) {
      res.status(400).send({
        status: "error",
        statusType: "notVerified",
        message: res.__("users.mailNotVerified"),
      });
    } else {
      res.status(200).send({
        status: "success",
        // accessToken: createAccesstoken(userStored),
        // refreshToken: jwt.createRefreshToken(userStored),
        user: {
          id: userStored.id,
          userId: userStored.userId,
          firstName: userStored.firstName,
          lastName: userStored.lastName,
          emailAddress: userStored.emailAddress,
          userRole: userStored.userRole,
          userType: userStored.userType,
          userAvatar: userStored.userAvatar,
          phoneNumber: userStored.phoneNumber,
          Role: userStored.Role,
        },
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Admin Log In Api<==================================
export async function logInAdmin(req, res, next) {
  const params = req.body;

  const email = params.email.trim().toLowerCase();
  const password = params.password.trim();

  try {
    let userStored = await Users.findOne({
      where: {
        emailAddress: email,
        status: "Active",
      },
    });

    if (!userStored) {
      return res
        .status(404)
        .send({ status: "error", message: res.__("noUser") });
    }

    PasswordHashing.comparePassword(
      password,
      userStored.userPassword,
      (err, check) => {
        if (err) {
          logger.log(err);
          return next(err);
        } else if (!check) {
          res
            .status(400)
            .send({ status: "error", message: res.__("users.wrongPassword") });
        } else {
          if (!userStored.emailVarified) {
            /// Send otp On Mail START
            SendOtp(userStored.emailAddress, userStored.firstName);
            // Send otp On Mail END

            res.status(400).send({
              status: "error",
              statusType: "notVerified",
              message: res.__("users.mailNotVerified"),
            });
          } else {
            res.status(200).send({
              status: "success",
              message: res.__("users.login"),
              accessToken: createAccesstoken(userStored),
              // refreshToken: jwt.createRefreshToken(userStored),
              user: {
                id: userStored.id,
                userId: userStored.userId,
                firstName: userStored.firstName,
                lastName: userStored.lastName,
                emailAddress: userStored.emailAddress,
                userType: userStored.userType,
                userRole: userStored.userRole,
                userAvatar: userStored.userAvatar,
              },
            });
          }
        }
      }
    );
  } catch (error) {
    next(error);
  }
}

//==============================>Verify OTP Api<==================================
export async function verifyOtp(req, res, next) {
  const params = req.body;

  const email = params.email.trim().toLowerCase();
  const otp = params.otp;

  try {
    let userStored = await Users.findOne({
      where: {
        emailAddress: email,
        status: "Active",
      },
      // include: [
      //   {
      //     model: Roles,
      //     attributes: ["id", "departmentID", "roleName", "accessIDs"],
      //   },
      // ],
    });

    if (!userStored) {
      return res
        .status(404)
        .send({ status: "error", message: res.__("noUser") });
    }

    if (
      Number(Math.floor(new Date().getTime() / 1000)) >
      Number(userStored.otpExpire)
    ) {
      return res.status(200).send({
        status: "error",
        message: res.__("users.otpExp"),
      });
    }

    if (Number(userStored.otpCode) !== Number(otp)) {
      res.status(404).send({
        status: "error",
        message: res.__("users.otpNotMatch"),
      });
    } else {
      Users.update({ emailVarified: true }, { where: { id: userStored.id } });

      res.status(200).send({
        status: "success",
        message: "Login successfully",
        accessToken: createAccesstoken(userStored),
        // refreshToken: jwt.createRefreshToken(userStored),
        user: {
          id: userStored.id,
          userId: userStored.userId,
          firstName: userStored.firstName,
          lastName: userStored.lastName,
          emailAddress: userStored.emailAddress,
          userRole: userStored.userRole,
          userAvatar: userStored.userAvatar,
          // Role: userStored.Role,
        },
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Create User Api<==================================
export async function createUser(req, res, next) {
  try {
    let userStored = await Users.findOne({
      where: {
        emailAddress: req.body.emailAddress,
        status: "Active",
      },
    });
    if (userStored) {
      return res
        .status(200)
        .send({ status: "error", message: res.__("users.mailAlready") });
    }
    if (req.file) {
      req.body.userAvatar =
        global.config.userAvatarPath + "/" + req.file.filename;
    }
    // Generate User ID
    req.body.userId = await generateID(Users, "USER");
    req.body.userType = "Admin";
    req.body.emailVarified = true;
    req.body.createdBy = req.user.id;
    let newUser = await Users.create(req.body);

    delete newUser.userPassword;
    res.status(201).send({
      status: "success",
      message: res.__("users.create"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update User Api<==================================
export async function updateUser(req, res, next) {
  const userID = req.params.id;
  req.body.updatedBy = req.user.id;
  req.body.updatedAt = new Date();
  try {
    const updateObj = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phoneNumber: req.body.phoneNumber,
    };
    if (req.file) {
      updateObj.userAvatar =
        global.config.userAvatarPath + "/" + req.file.filename;
    }

    let newUser = await Users.update(updateObj, {
      where: { id: userID },
    });

    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("users.update"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update User Status Api<==================================
export async function updateUserStatus(req, res, next) {
  const userID = req.params.id;
  try {
    let data = await Users.update(
      { status: req.body.status },
      { where: { id: userID } }
    );
    if (data[0] == 0) {
      return res.status(400).send({
        status: "error",
        message: res.__("serverError"),
      });
    }

    if (data[0] == 1 && req.body.status === "Active") {
      return res.status(200).send({
        status: "success",
        message: res.__("users.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("users.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("users.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Delete User Api<==================================
export async function deleteUser(req, res, next) {
  const userID = req.params.id;

  try {
    let data = await Users.destroy({
      where: {
        id: userID,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("users.delete"),
        data: data,
      });
    } else {
      res.status(400).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Get User Listing Api<==================================
export async function getUsers(req, res, next) {
  let query = {};

  try {
    let limit = req?.query?.limit ? Number(req.query.limit) : 10;
    if (req.query?.page) {
      query["limit"] = limit;
      query["offset"] = (Number(req.query.page) - 1) * limit;
    }

    let order = req.query?.order ? req.query?.order : "desc";

    console.log(req.query);
    if (req.query?.orderBy) {
      query["order"] = [[req.query?.orderBy, order]];
    } else {
      query["order"] = [["id", order]];
    }

    //// Get only Active and Inactive record
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
      userType: "Users",
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { userId: { [Op.like]: "%" + req.query?.search + "%" } },
        { firstName: { [Op.like]: "%" + req.query?.search + "%" } },
        { lastName: { [Op.like]: "%" + req.query?.search + "%" } },
        { emailAddress: { [Op.like]: "%" + req.query?.search + "%" } },
        { phoneNumber: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    //// Select attributes
    query["attributes"] = [
      "id",
      "userId",
      "firstName",
      "lastName",
      "emailAddress",
      "phoneNumber",
      "userType",
      "userAvatar",
      "status",
    ];
    let data = await Users.findAndCountAll(query);

    res.status(200).send({
      status: "success",
      total: data.count,
      data: data.rows,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==============================>Get User By Id Api<==================================
export async function getUserById(req, res, next) {
  let query = {};

  try {
    query["where"] = { id: req.params.id, status: "Active" };
    // query["include"] = [
    //   {
    //     model: Roles,
    //     attributes: ["id", "departmentID", "roleName", "accessIDs"],
    //   },
    // ];
    query["attributes"] = [
      "id",
      "userId",
      "firstName",
      "lastName",
      "emailAddress",
      "phoneNumber",
      "userAvatar",
      "status",
    ];
    let data = await Users.findOne(query);

    if (!data) {
      return res.status(404).send({
        status: "error",
        message: res.__("noUser"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: "",
      data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Send OTP Api<==================================
export async function sendOTPFn(req, res, next) {
  try {
    const user = await Users.findOne({
      where: {
        emailAddress: req.body.email,
        status: "Active",
      },
    });
    if (!user) {
      return res.status(400).send({
        status: "error",
        message: res.__("users.mailNotRegis"),
      });
    }
    SendOtp(user.emailAddress, user.firstName);
    res.status(200).send({
      status: "success",
      result: "OTP Send",
      message: res.__("users.sendOtp"),
    });
  } catch (error) {
    next(error);
  }
}

// +++++++++++++++>Send Otp function<++++++++++++++++++++
function SendOtp(emailAddress, firstName) {
  const emailData = {
    to: emailAddress,
    subject: "One-time password",
  };

  const otp = Math.floor(100000 + Math.random() * 900000);
  const EXPIRE_IN = Math.floor(new Date().getTime() / 1000) + 60 * 60;
  return new Promise((resolve, reject) => {
    Users.update(
      { otpCode: otp, otpExpire: EXPIRE_IN },
      { where: { emailAddress, status: "Active" } }
    )
      .then(async (data) => {
        if (process.env.MAIL_DRIVER === "sendmail") {
          return await sendMail(emailData, {
            otpCode: otp,
            firstName,
            emailAddress,
          });
        } else {
          return await Mail(emailData, {
            otpCode: otp,
            firstName,
            emailAddress,
          });
        }
      })
      .then((data) => {
        resolve(data);
      })
      .catch((err) => {
        logger.error(err);
        reject(err);
      });
  });
}

//==============================>Change Password Api<==================================
export async function changePassword(req, res, next) {
  try {
    let value = req.body.currentPassword;
    let user = await Users.findOne({
      where: {
        id: req.user.id,
      },
    });
    let checked = await PasswordHashing.comparePassword(
      value,
      user.userPassword
    );
    if (!checked) {
      return res.status(400).send({
        status: "error",
        message: res.__("users.incorrectCurrentPass"),
      });
    }
    let newUser = await Users.update(
      {
        userPassword: req.body.newPassword,
      },
      {
        where: { id: req.user.id },
        individualHooks: true,
      }
    );
    newUser = JSON.stringify(newUser[1][0]);
    newUser = JSON.parse(newUser);
    // send mail
    const emailData = {
      to: newUser.emailAddress,
      subject: "Password changed",
    };
    newUser.passwordChange = true;
    newUser.passwordChangeDate = moment().format("MMMM Do, YYYY");
    delete newUser.userPassword;
    delete newUser.otpCode;
    const data = {
      emailAddress: user.emailAddress,
      firstName: user.firstName,
      userPassword: req.body.newPassword,
      changePassword: true,
    };

    if (process.env.MAIL_DRIVER === "sendmail") {
      sendMail(emailData, data);
    } else {
      Mail(emailData, data);
    }
    res.status(200).send({
      status: "success",
      message: res.__("users.changPassword"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Forget Password Api<===========================
export async function forgetPassword(req, res, next) {
  const params = req.body;

  const otp = params.otp.trim();
  const newPassword = params.newPassword.trim();
  const updatedObj = {
    otpCode: Number(otp),
    status: "Active",
  };
  if (req?.user?.id) {
    updatedObj["id"] = req.user.id;
  } else if (req?.body?.email) {
    updatedObj["emailAddress"] = req.body.email;
  } else {
    return res
      .status(400)
      .send({ status: "false", message: "email is required" });
  }
  try {
    let userStored = await Users.findOne({
      where: updatedObj,
    });

    if (!userStored) {
      return res
        .status(200)
        .send({ status: "error", message: res.__("users.otpNotMatch") });
    }

    if (userStored.otpExpire < Math.floor(new Date().getTime() / 1000)) {
      res.status(200).send({
        status: "error",
        message: res.__("users.otpExp"),
      });
    }

    let data = await Users.update(
      { userPassword: newPassword },
      { where: updatedObj, individualHooks: true }
    );
    data = JSON.stringify(data[1][0]);
    data = JSON.parse(data);
    // send mail
    const emailData = {
      to: data.emailAddress,
      subject: "Password changed",
    };
    const newData = {
      forgetPassword: true,
      firstName: userStored.firstName,
      emailAddress: userStored.emailAddress,
      userPassword: req.body.newPassword,
    };
    data.passwordChange = true;
    data.passwordChangeDate = moment().format("MMMM Do, YYYY");
    delete data.userPassword;
    delete data.otpCode;

    if (process.env.MAIL_DRIVER === "sendmail") {
      sendMail(emailData, newData);
    } else {
      Mail(emailData, newData);
    }
    if (data) {
      return res.status(200).send({
        status: "success",
        message: res.__("users.passwordUpdate"),
      });
    }
    res.status(200).send({
      status: "error",
      message: res.__("serverError"),
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==============================>Update User Profile Api<==================================
export async function updateUserProfile(req, res, next) {
  const userID = req.user.id;
  req.body.updatedBy = req.user.id;
  req.body.updatedAt = new Date();
  try {
    const updateObj = {
      firstName: req?.body?.firstName,
      lastName: req?.body?.lastName,
      phoneNumber: req?.body?.phoneNumber,
    };
    if (req.file) {
      updateObj.userAvatar =
        global.config.userAvatarPath + req.file.filename;
    }
    let newUser = await Users.update(updateObj, {
      where: { id: userID },
    });

    let data = await Users.findOne({ where: { id: req.user.id }, attributes: ["firstName", "lastName", "phoneNumber","userAvatar"]})

    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("users.userUpdate"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}



