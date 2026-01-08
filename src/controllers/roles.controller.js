const { sequelize, Roles, Departments } = require("../models");
import { Op } from "sequelize";

// >>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF ROLE<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

//==============================>Create Role Api<==================================
export async function createRole(req, res, next) {
  try {
    req.body.createdBy = req.user.id;
    req.body.accessIDs = req.body.accessIDs.toString();
    req.body.createdBy = req.user.id;
    req.body.createdAt = new Date();
    let data = await Roles.create(req.body);

    res.status(200).send({
      status: "success",
      message: res.__("roles.create"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Role Api<==================================
export async function updateRole(req, res, next) {
  try {
    req.body.accessIDs = req.body.accessIDs.toString();
    req.body.updatedBy = req.user.id;
    req.body.updatedAt = new Date();
    let data = await Roles.update(req.body, {
      where: { id: req.params.id },
    });

    res.status(200).send({
      status: "success",
      message: res.__("roles.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Update Role Status Api<==================================
export async function updateRoleStatus(req, res, next) {
  try {
    let data = await Roles.update(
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
        message: res.__("roles.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("roles.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("roles.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==============================>Get Role Listing Api<==================================
export async function getRoles(req, res, next) {
  let query = {};

  try {
    let limit = req?.query?.limit ? Number(req.query.limit) : 10;
    if (req.query?.page) {
      query["limit"] = limit;
      query["offset"] = (Number(req.query.page) - 1) * limit;
    }

    let order = req.query?.order ? req.query?.order : "desc";
    query["order"] = req.query?.orderBy ? [[req.query.orderBy, order]] : [["id", order]];

    // Get only Active and Inactive records
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
    };

    // Search logic
    if (req.query?.search) {
      const searchTerm = req.query.search.trim();
      const searchTerms = searchTerm.split(" "); // Split by space

      if (searchTerms.length > 1) {
        // Multi-term search
        query["where"][Op.and] = searchTerms.map((term) => ({
          [Op.or]: [
            { roleName: { [Op.like]: `%${term}%` } },
            { status: { [Op.like]: `%${term}%` } },
            { "$Department.departmentName$": { [Op.like]: `%${term}%` } },
          ],
        }));
      } else {
        // Single-term search
        query["where"][Op.or] = [
          { roleName: { [Op.like]: `%${searchTerm}%` } },
          { status: { [Op.like]: `%${searchTerm}%` } },
          { "$Department.departmentName$": { [Op.like]: `%${searchTerm}%` } },
        ];
      }
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    // Select attributes
    query["attributes"] = [
      "id",
      "roleName",
      "departmentID",
      "accessIDs",
      "note",
      "createdAt",
      "status",
    ];

    query["include"] = [
      {
        model: Departments,
        attributes: ["id", "departmentName"],
        as: "Department",
      },
    ];

    let data = await Roles.findAndCountAll(query);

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
export async function getRoleById(req, res, next) {
  let query = {};

  try {
    query["where"] = { id: req.params.id };
    query["attributes"] = [
      "id",
      "roleName",
      "departmentID",
      "accessIDs",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Roles.findOne(query);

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
export async function deleteRole(req, res, next) {
  try {
    let data = await Roles.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("roles.delete"),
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

//=====================>Get Role By Department By Id Api<====================
export async function getRolesByDepartmentId(req, res, next) {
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
        [Op.or]: ["Active"],
      },
      departmentID: req.params.departmentID,
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { roleName: { [Op.like]: "%" + req.query?.search + "%" } },
        { note: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = {
        ...query["where"],
        ...req.query.where,
      };
    }

    //// Select attributes
    query["attributes"] = [
      "id",
      "roleName",
      "departmentID",
      "accessIDs",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Roles.findAndCountAll(query);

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
