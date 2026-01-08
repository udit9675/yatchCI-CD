const {
  sequelize,
  Users,
  Roles,
  Departments,
  ServiceRequests,
  Services,
  AssignUsers,
  StaffPersonalDetails,
  Documents,
} = require("../models");
import { Op, QueryTypes } from "sequelize";
import {generateID} from "../utlis/generate-id";


//>>>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF STAFF<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

//==============================>Create Staff Api<==================================
export async function createStaff(req, res, next) {
  try {
    // Generate User ID
    if (!req.user.hasAccess("Staff-write")) return next("AccessDenied");
    req.body.userId = await generateID(Users,"ST");
    req.body.userType = "Staff";
    req.body.createdBy = req.user.id;
    req.body.emailVarified = true;
    req.body.createdAt = new Date();
    console.log(req.body, "body");
    let newUser = await Users.create(req.body);
    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("staffs.create"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Staff Api<==================================
export async function updateStaff(req, res, next) {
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
        userType: "Staff",
      },
    });

    delete newUser.userPassword;
    res.status(200).send({
      status: "success",
      message: res.__("staffs.update"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}

//=========================>Update Staff Owner Api<==============================
export async function updateStaffStatus(req, res, next) {
  try {
    if (!req.permission.global) req.params.id = req.user.id;
    let newUser = await Users.update(
      { status: req.body.status },
      { where: { id: req.params.id, userType: "Staff" } }
    );

    if (req.body.status === "Active") {
      res.status(200).send({
        status: "success",
        message: res.__("staffs.active"),
        data: newUser,
      });
    }
    if (req.body.status === "Inactive") {
      res.status(200).send({
        status: "success",
        message: res.__("staffs.inActive"),
        data: newUser,
      });
    }
  } catch (error) {
    next(error);
  }
}

//==============================>Delete Staff Api<==================================
export async function deleteStaff(req, res, next) {
  if (!req.permission.global) req.params.id = req.user.id;
  try {
    let data = await Users.destroy({
      where: {
        id: req.params.id,
      },
      userType: "Staff",
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("staffs.delete"),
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

//==============================>Listing Of Staff Api<==================================
export async function getStaffs(req, res, next) {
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
      userType: "Staff",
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
      "status",
      "userAvatar",
    ];
    query["include"] = [
      {
        model: Roles,
        attributes: ["id", "roleName", "departmentID"],
        include: {
          model: Departments,
          attributes: ["id", "departmentName"],
        },
      },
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

//==============================>Get Staff By Id Api<==================================
export async function getStaffById(req, res, next) {
  let query = {};

  try {
    if (!req.permission.global) req.params.id = req.user.id;
    query["where"] = { id: req.params.id, userType: "Staff" };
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
    query["include"] = [
      {
        model: Roles,
        attributes: ["id", "roleName", "departmentID"],
        include: {
          model: Departments,
          attributes: ["id", "departmentName"],
        },
      },
      {
        model:AssignUsers,
        as:"assignUserDetails",
        attributes:[
          "id",
          "serviceRequestId",
          "userId"
        ],
        include:[
          {
            model:ServiceRequests,
            as:"serviceRequestDetail",
            include:[
              {
                model:Services,
                as:"serviceDetails"
              }
            ]
          }
        ]
      }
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
