const { sequelize, Supports, Users, SupportLogs } = require("../models");
import { Op, where } from "sequelize";
import supports from "../models/supports";
import generateRendomID from "../utlis/generate-id";


//>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF SUPPORT<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<


//=================================>Create Support Api<===================================
export async function createSupport(req, res, next) {
  try {
      req.body.userId = req?.user?.id;
      req.body.createdBy = req?.user?.id;
      req.body.supportGenrateId = generateRendomID("SUPP");
      let data = await Supports.create(req.body);
      return res.status(201).send({
        status: "success",
        message: res.__("support.create"),
        data: data,
      });
  } catch (error) {
    next(error);
  }
}

//=================================>Get Support Listing Api<===================================
export async function getSupport(req, res, next) {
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
   if(req.user.userType === "YachtOwner"){
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
      userId: req.user.id,
    };
   }else{
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
    };
   }

    if (req.query?.search) {
      query["where"][Op.or] = [
        { userId: { [Op.like]: "%" + req.query?.search + "%" } },
        { supportGenrateId: { [Op.like]: "%" + req.query?.search + "%" } },
        { title: { [Op.like]: "%" + req.query?.search + "%" } },
        { message: { [Op.like]: "%" + req.query?.search + "%" } },
        { supportStatus: { [Op.like]: "%" + req.query?.search + "%" } },
        { status: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    query["include"] = [
      {
        model: Users,
        as: "userDetail",
        attributes: [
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
        ],
      },
    ];

    //// Select attributes
    query["attributes"] = [
      "id",
      "userId",
      "supportGenrateId",
      "title",
      "message",
      "supportStatus",
      "createdAt",
      "status",
    ];
    query["distinct"] = true;
    let data = await Supports.findAndCountAll(query);

    res.status(200).send({
      status: "success",
      message: "",
      total: data.count,
      data: data.rows,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

export async function getSupportById(req, res, next) {
  let query = {};

  try {
    query["where"] = {
      id: req.params.id,
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
    };

    query["include"] = [
      {
        model: Users,
        as: "userDetail",
        attributes: [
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
        ],
      },
    ];

    query["attributes"] = [
      "id",
      "userId",
      "supportGenrateId",
      "title",
      "message",
      "supportStatus",
      "createdAt",
      "status",
    ];
    let data = await Supports.findOne(query);

    if (!data) {
      return res.status(404).send({
        status: "error",
        message: res.__("noData"),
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

//=================================>Delete Support Api<===================================
export async function deleteSupportById(req, res, next) {
  try {
    let data = await Supports.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("support.deleted"),
        data: data,
      });
    } else {
      res.status(404).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }
  } catch (error) {
    next(error);
  }
}
//=================================>Update Support Api<===================================
export async function updateSupportById(req, res, next) {
  try {
    let supportData = await Supports.findOne({where:{id:req.params.id,supportStatus:"Open"}});
    if(!supportData){
      return res.status(500).send({
        status: "error",
        message: res.__("support.close"),
      });
    }
    if(req?.body?.supportStatus){
       await Supports.update({
        supportStatus:req?.body?.supportStatus,
        updatedAt:new Date(),
        updatedBy: req?.user?.id
      }, {
        where: { id: req.params.id },
      });
    }
    if(req?.body?.message){
      await SupportLogs.create({
        supportId: req?.params?.id,
        message:req?.body?.message,
        createdBy:new Date(),
        createdBy: req?.user?.id
      });
    }
    return res.status(200).send({
      status: "success",
      message: res.__("support.update"),
    });
  } catch (error) {
    next(error);
  }
}

//=================================>Update Support Status Api<===================================
export async function updateSupportStatusById(req, res, next) {
  const userID = req.params.id;
  try {
    let newUser = await Supports.update(
      { status: req.body.status },
      { where: { id: userID } }
    );

    if (newUser[0] == 0) {
      return res.status(400).send({
        status: "error",
        message: res.__("serverError"),
      });
    }
    if (newUser[0] == 1 && req.body.status === "Active") {
      return res.status(200).send({
        status: "success",
        message: res.__("support.active"),
        data: newUser,
      });
    }
    if (newUser[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("support.inActive"),
        data: newUser,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("support.update"),
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}
