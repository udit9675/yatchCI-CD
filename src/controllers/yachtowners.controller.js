const {
  sequelize,
  Users,
  Roles,
  Departments,
  StaffPersonalDetails,
  Documents,
} = require("../models");
import { Op, QueryTypes } from "sequelize";
import logger from "../config/winston";
import { generateID, generatePassword } from "../utlis/generate-id";
import PasswordHashing from "../utlis/password-hashing";
import { createAccesstoken, parseJwt } from "../utlis/jwt";
import Mail from "../services/mail";
import sendMail from "../services/send-mail";


//>>>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF YACHT OWNER<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<


//==============================>Yacht Owner Me Api<==================================
export async function checkYachtOwnerStatus(req, res, next) {
  try {
    const userStored = await Users.findOne({
      where: {
        id: req.user.id,
      },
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
        },
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Yacht Owner Log In Api<==================================
export async function logInYachtOwner(req, res, next) {
  const params = req.body;

  const email = params.email.trim().toLowerCase();
  const password = params.password.trim();

  try {
    let userStored = await Users.findOne({
      where: {
        emailAddress: email,
        status: "Active",
        userType: "YachtOwner"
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
                phoneNumber: userStored.phoneNumber,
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

//==============================>Create Yacht Owner Api<==================================
export async function createYachtOwner(req, res, next) {
  try {
    // Generate User ID
    // if (!req.user.hasAccess("Staff-write")) return next("AccessDenied");
    req.body.userId = await generateID(Users, "OW");
    req.body.userType = "YachtOwner";
    req.body.userRole = "YachtOwner";
    req.body.createdBy = req.user.id;
    req.body.emailVarified = true;
    req.body.createdAt = new Date();
    let newUser = await Users.create(req.body);
    // email function
    let emailData = {
      to: req.body.emailAddress,
      subject: "Registration  Created Successfully",
    };
    let newData = {
      registrationByAdmin: true,
      firstName: newUser?.firstName,
      emailAddress: newUser?.emailAddress,
      userPassword: req?.body?.userPassword
    }
    if (process.env.MAIL_DRIVER === "sendmail") {
      await sendMail(emailData, newData, "send-otp.html");
    } else {
      await Mail(emailData, newData, 'send-otp.html');
    }
    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("yachtOwners.create"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}
//==============================>SignUp Yacht Owner Api<==================================
export async function SignUpYachtOwner(req, res, next) {
  try {
    // Generate User ID
    // if (!req.user.hasAccess("Staff-write")) return next("AccessDenied");
    req.body.userId = await generateID(Users, "OW");
    req.body.userType = "YachtOwner";
    req.body.userRole = "YachtOwner";
    req.body.emailVarified = false;
    req.body.createdAt = new Date();
    req.body.otpCode = Math.floor(100000 + Math.random() * 900000);
    req.body.otpExpire = Math.floor(new Date().getTime() / 1000) + 60 * 60;

    let newUser = await Users.create(req.body);
    // Send Mail
    let emailData = {
      to: req.body.emailAddress,
      subject: "Registration Created Successfully",
    };
    let newData = {
      registrationByYachtOwner: true,
      firstName: newUser?.firstName,
      otpCodeNumber: req.body?.otpCode
    }

    if (process.env.MAIL_DRIVER === "sendmail") {
      await sendMail(emailData, newData, "send-otp.html");
    } else {
      await Mail(emailData, newData, 'send-otp.html');
    }
    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("yachtOwners.create"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Yacht Owner Api<==================================
export async function updateYachtOwner(req, res, next) {
  const userID = req.params.id;

  if (req.file)
    req.body.userAvatar = global.config.userAvatarPath + req.file.filename;

  if (!req.permission.global) {
    if (req.body?.userType) delete req.body.userType;
    if (req.body?.userRole) delete req.body.userRole;
    if (req?.body?.emailAddress) delete req.body.emailAddress;
    if (req?.body?.dateOfBirth) delete req.body.dateOfBirth;
  }
  req.body.updatedBy = req.user.id;
  req.body.updatedAt = new Date();
  try {
    let newUser = await Users.update(req.body, {
      where: {
        id: userID,
        userType: "YachtOwner",
      },
    });

    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("yachtOwners.update"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//============================>Update Yacht Owner Status Api<============================
export async function updateYachtOwnerStatus(req, res, next) {
  try {
    // if (!req.permission.global) req.params.id = req.user.id;
    let newUser = await Users.update(
      { status: req.body.status },
      { where: { id: req.params.id, userType: "YachtOwner" } }
    );

    if (req.body.status === "Active") {
      res.status(200).send({
        status: "success",
        message: res.__("yachtOwners.active"),
        data: newUser,
      });
    }
    if (req.body.status === "Inactive") {
      res.status(200).send({
        status: "success",
        message: res.__("yachtOwners.inActive"),
        data: newUser,
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Delete Yacht Owner Api<==================================
export async function deleteYachtOwner(req, res, next) {
  // if (!req.permission.global) req.params.id = req.user.id;
  try {
    let data = await Users.destroy({
      where: {
        id: req.params.id,
      },
      userType: "YachtOwner",
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("yachtOwners.delete"),
        data: data,
      });
    } else {
      res.status(200).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Get Listing Yacht Owner Api<==================================
export async function getYachtOwners(req, res, next) {
  let query = {};

  try {
    let limit = req?.query?.limit ? Number(req.query.limit) : 10;
    if (req.query?.page) {
      query["limit"] = limit;
      query["offset"] = (Number(req.query.page) - 1) * limit;
    }

    let order = req.query?.order ? req.query?.order : "desc";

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
      userType: "YachtOwner",
    };
    if (!req.permission.global) query["where"]["id"] = req.user.id;
    if (req.query?.search) {
      query["where"][Op.or] = [
        { userId: { [Op.like]: "%" + req.query?.search + "%" } },
        { firstName: { [Op.like]: "%" + req.query?.search + "%" } },
        { lastName: { [Op.like]: "%" + req.query?.search + "%" } },
        { emailAddress: { [Op.like]: "%" + req.query?.search + "%" } },
        { phoneNumber: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    //// Select attributes
    query["attributes"] = [
      "id",
      "userId",
      "firstName",
      "lastName",
      "emailAddress",
      "userType",
      "userRole",
      "phoneNumber",
      "startDate",
      "endDate",
      "dateOfBirth",
      "status",
      "userAvatar",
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

//==============================>Get Yacht Owner By Id Api<==================================
export async function getYachtOwnerById(req, res, next) {
  let query = {};

  try {
    if (!req.permission.global) req.params.id = req.user.id;
    query["where"] = { id: req.params.id, userType: "YachtOwner" };
    query["attributes"] = [
      "id",
      "userId",
      "firstName",
      "lastName",
      "emailAddress",
      "userType",
      "userRole",
      "phoneNumber",
      "startDate",
      "endDate",
      "dateOfBirth",
      "status",
      "userAvatar",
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
        if (process.env.MAILER_DRIVER === "sendmail") {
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
//  login social media
const loginRes = (userStored) => {
  return {
    status: "success",
    accessToken: createAccesstoken(userStored),
    // refreshToken: jwt.createRefreshToken(userStored),
    user: {
      id: userStored.id,
      userId: userStored.userId,
      firstName: userStored.firstName,
      lastName: userStored.lastName,
      emailAddress: userStored.emailAddress,
      userType: userStored.userType,
      userAvatar: userStored.userAvatar,
    },
  };
};

// =====================> login with google Token <========================
export async function logInWithGoogleToken(req, res, next) {
  let params = {};
  const query = {};
  query["where"] = {
    status: "Active",
    userType: "YachtOwner",
  };
  if (!req.body?.token) {
    return res.status(200).send({
      status: "success",
      message: "Social media key required",
    });
  }
  try {
    const payloads = parseJwt(req.body.token);
    const firstName = payloads.name;
    const userAvatar = payloads.picture;
    const lastName = "null";
    const emailAddress = payloads.email;
    const emailVarified = payloads.email_verified;
    const googleId = payloads.sub;
    query.where.emailAddress = emailAddress;
    let userStored = await Users.findOne(query);
    if (!userStored) {
      params.firstName = firstName;
      params.lastName = lastName;
      params.userAvatar = userAvatar;
      params.emailVarified = 1;
      // Generate User ID
      params.userId = await generateID(Users, "OW");
      params.userType = "YachtOwner";
      params.userPassword = generatePassword("pass");
      params.googleId = googleId;
      const where = {
        firstName: firstName,
        lastName: lastName,
        emailAddress: emailAddress,
        userAvatar: userAvatar,
        userId: await generateID(Users, "OW"),
        userType: "YachtOwner",
        userRole: "YachtOwner",
        userPassword: generatePassword("pass"),
        googleId: googleId,
        emailVarified: 1,
      };
      let newUser = await Users.create(where);
      if (newUser) {
        // send mail
        const emailData = {
          to: newUser.emailAddress,
          subject: "Thank you for your registration",
        };
        const query = {};
        query["where"] = {
          status: "Active",
          userType: "YachtOwner",
          id: newUser.id,
        };
        let userStored = await Users.findOne(query);
        userStored = JSON.stringify(userStored);
        userStored = JSON.parse(userStored);
        delete userStored.userPassword;
        delete userStored.otpCode;
        const newData = {
          firstName: userStored?.firstName,
          emailAddress: userStored?.emailAddress,
          userPassword: where?.userPassword,
          RegistationByGoogle: true
        }
        console.log("newData", newData);
        if (process.env.MAIL_DRIVER === "sendmail") {
          // mail for staff
          sendMail(emailData, newData, "send-otp.html");
        } else {
          // mail for staff
          Mail(emailData, newData, "send-otp.html");
        }
        return res.status(200).send(loginRes(userStored));
        // send mail on registration
      } else {
        res.status(404).send({
          status: "error",
          message: res.__("serverError"),
        });
      }
    } else {
      const updateObj = {
        googleId: googleId,
        emailVarified: 1,
      };

      await Users.update(updateObj, {
        where: { id: userStored.id },
      });

      return res.status(200).send(loginRes(userStored));
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
}

// =====================> login with Apple Token <========================
export async function logInWithAppleToken(req, res, next) {
  let params = {};
  const query = {};

  query["where"] = {
    status: "Active",
    userType: "YachtOwner",
  };

  if (!req.body?.token) {
    return res.status(200).send({
      status: "success",
      message: "Social media key required",
    });
  }
  try {
    const payloads = parseJwt(req.body.token);
    const lastName = "";
    const firstName = "Guest";
    const email = payloads.email;
    const emailVerified = payloads.email_verified;
    const appleId = payloads.sub;
    query.where.emailAddress = email;

    let userStored = await Users.findOne(query);

    if (!userStored) {
      params.firstName = firstName;
      params.lastName = lastName;
      params.emailVarified = 1;
      // Generate User ID
      params.userId = await generateID(Users, "OW");
      params.userType = "YachtOwner";
      params.userPassword = generatePassword("pass");
      params.appleId = appleId;
      const where = {
        firstName: firstName,
        lastName: lastName,
        emailAddress: email,
        userId: await generateID(Users, "OW"),
        userType: "YachtOwner",
        userRole: "YachtOwner",
        userPassword: generatePassword("pass"),
        appleId: appleId,
        emailVarified: 1,
      };

      let newUser = await Users.create(where);
      const data = {
        firstName: newUser.firstName,
        emailAddress: newUser.emailAddress,
        userPassword: where?.userPassword,
        logInWithAppleToken: true
      }
      if (newUser) {
        // send mail
        const emailData = {
          to: newUser.emailAddress,
          subject: "Thank you for your registration",
        };
        const query = {};
        query["where"] = {
          status: "Active",
          userType: "YachtOwner",
          id: newUser.id,
        };

        let userStored = await Users.findOne(query);
        userStored = JSON.stringify(userStored);
        userStored = JSON.parse(userStored);
        userStored.registration = true;
        delete userStored.userPassword;
        delete userStored.otpCode;
        // send mail on registration
        if (process.env.MAIL_DRIVER === "sendmail") {
          sendMail(emailData, data, "send-otp.html")
        } else {
          Mail(emailData, data, "send-otp.html");
        }

        return res.status(200).send(loginRes(userStored));
      } else {
        res.status(404).send({
          status: "error",
          message: res.__("serverError"),
          data: data,
        });
      }
    } else {
      const updateObj = {
        appleId: appleId,
        emailVarified: 1,
      };

      await Users.update(updateObj, {
        where: { id: userStored.id },
      });
      return res.status(200).send(loginRes(userStored));
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
}