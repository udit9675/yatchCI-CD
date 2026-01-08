const { sequelize, Departments } = require("../models");
import { Op } from "sequelize";


// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF DEPARTMENTS<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<


//==============================>Create Department Api<==================================
export async function createDepartment(req, res, next) {
  try {
    req.body.createdBy = req.user.id;
    req.body.createdBy = req.user.id;
    req.body.createdAt = new Date();
    let data = await Departments.create(req.body);

    res.status(200).send({
      status: "success",
      message: res.__("departments.create"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Department Api<==================================
export async function updateDepartment(req, res, next) {
  try {
    req.body.updatedBy = req.user.id;
    req.body.updatedAt = new Date();
    let data = await Departments.update(req.body, {
      where: { id: req.params.id },
    });

    res.status(200).send({
      status: "success",
      message: res.__("departments.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Department Status Api<==================================
export async function updateDepartmentStatus(req, res, next) {
  try {
    req.body.updatedBy = req.user.id;
    req.body.updatedAt = new Date();
    let data = await Departments.update(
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
        message: res.__("departments.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("departments.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("departments.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}




//==============================>Get Listing Of Department Api<==================================
export async function getDepartments(req, res, next) {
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

    // Get only Active and Inactive record
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { departmentName: { [Op.like]: "%" + req.query?.search + "%" } },
        { note: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    //// Select attributes
    query["attributes"] = [
      "id",
      "departmentName",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Departments.findAndCountAll(query);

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

//==============================>Get Department By Id Api<==================================
export async function getDepartmentById(req, res, next) {
  let query = {};

  try {
    query["where"] = { id: req.params.id };
    query["attributes"] = [
      "id",
      "departmentName",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Departments.findOne(query);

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

//==============================>Delete Department Api<==================================
export async function deleteDepartment(req, res, next) {
  try {
    let data = await Departments.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("departments.delete"),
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
