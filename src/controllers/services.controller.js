const { sequelize, Services } = require("../models");
import { Op } from "sequelize";

// >>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF ROLE<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

//==============================>Create Role Api<==================================
export async function createService(req, res, next) {
  try {
    if (req.file) {
      req.body.serviceImage =
        global.config.serviceImagePath + req.file.filename;
    }
    req.body.createdBy = req.user.id;
    req.body.createdBy = req.user.id;
    req.body.createdAt = new Date();
    let data = await Services.create(req.body);

    res.status(200).send({
      status: "success",
      message: res.__("services.create"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Role Api<==================================
export async function updateService(req, res, next) {
  try {
    req.body.updatedBy = req.user.id;
    req.body.updatedAt = new Date();
    if (req.file) {
      req.body.serviceImage =
        global.config.serviceImagePath + req.file.filename;
    }
    let data = await Services.update(req.body, {
      where: { id: req.params.id },
    });
    res.status(200).send({
      status: "success",
      message: res.__("services.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}


//==============================>Update Role Status Api<==================================
export async function updateServiceStatus(req, res, next) {
  try {
    let data = await Services.update(
      { status: req.body.status },
      { where: { id: req.params.id } }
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
        message: res.__("services.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("services.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("services.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Get Role Listing Api<==================================
export async function getServices(req, res, next) {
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
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { serviceName: { [Op.like]: "%" + req.query?.search + "%" } },
        { note: { [Op.like]: "%" + req.query?.search + "%" } },
        { status: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    //// Select attributes
    query["attributes"] = [
      "id",
      "serviceName",
      "serviceImage",
      "questions",
      "answers",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Services.findAndCountAll(query);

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

//==============================>Get Role By Id Api<==================================
export async function getServiceById(req, res, next) {
  let query = {};
  try {
    query["where"] = { id: req.params.id };
    query["attributes"] = [
      "id",
      "serviceName",
      "serviceImage",
      "questions",
      "answers",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Services.findOne(query);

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

//==============================>Delete Role Api<==================================
export async function deleteService(req, res, next) {
  try {
    let data = await Services.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("services.delete"),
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
