const {
  sequelize,
  UsersFcmTokens,
  Notifications,
  Users,
  Instructions,
} = require("../models");
import { Op } from "sequelize";

// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>CURD API OF NOTIFICATIONS>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

// ====================>Create Notifications Api<=====================
export async function createNotification(req, res, next) {
  try {
    if (req.file) {
      req.body.image =
        global.config.notificationImagePath + "/" + req.file.filename;
    }
    req.body.createdBy = req.user.id;
    let data = await Notifications.create(req.body);
    res.status(201).send({
      status: "success",
      message: res.__("notification.create"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

// ====================>Update Notifications Api<=====================
export async function updateNotification(req, res, next) {
  try {
    if (req.file) {
      req.body.image =
        global.config.notificationImagePath + "/" + req.file.filename;
    }
    let data = await Notifications.update(req.body, {
      where: { id: req.params.id },
    });

    res.status(200).send({
      status: "success",
      message: res.__("notification.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

// ====================>Update Notifications Status Api<=====================
export async function updateNotificationByStatus(req, res, next) {
  try {
    let data = await Notifications.update(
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
        message: res.__("notification.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("notification.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("notification.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

// ====================>Get Listing OF Notifications Api<=====================
export async function getNotifications(req, res, next) {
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
      userId: req?.user?.id,
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { path: { [Op.like]: "%" + req.query?.search + "%" } },
        { title: { [Op.like]: "%" + req.query?.search + "%" } },
        { subTitle: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // if (req.user.userType === "Staff") {
    //   query["where"]["userId"] = req.user.id;
    // }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    //// Select attributes
    query["attributes"] = [
      "id",
      "path",
      "title",
      "serviceRequestId",
      "subTitle",
      "readStatus",
      "userId",
      "admin",
      "image",
      "type",
      "note",
      "createdAt",
      "status",
    ];
    let data = await Notifications.findAndCountAll(query);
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

// ====================>Get Notifications By Id Api<=====================
export async function getNotificationById(req, res, next){
let query = {};
try {
  query["where"] = { id: req.params.id, status: "Active" };
  query["attributes"] = [
    "id",
    "path",
    "title",
    "subTitle",
    "readStatus",
    "userId",
    "admin",
    "serviceRequestId",
    "image",
    "type",
    "note",
    "createdAt",
    "status",
  ];
  let data = await Notifications.findOne(query);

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

// ====================>Delete Notifications Api<=====================
export async function deleteNotification(req, res, next) {
  try {
    let data = await Notifications.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("notification.deleted"),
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
// ====================>Delete Notifications By UserId Api<=====================
export async function deleteNotificationByUserId(req, res, next) {
  try {
    let data = await Notifications.destroy({
      where: {
        userId: req?.params?.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("notification.deleted"),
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

// ====================>Read Notification by Id<=====================
export async function readNotificationById(req, res, next) {
  try {
    let data = await Notifications.update(
      { readStatus: true },
      { where: { id: req.params.id } }
    );
    res.status(200).send({
      status: "success",
      message: res.__("notification.readNotification"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

// ====================>Read All Notification by User Id<=====================
export async function readAllNotification(req, res, next) {
  try {
   
    let data = await Notifications.update(
      { readStatus: true },
      { where: { userId: req.params.userId } }
    );
    res.status(200).send({
      status: "success",
      message: res.__("notification.readNotification"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

// ====================>Get Unread Count<=====================
export async function unreadCountNotification(req, res, next) {
  try {
    const data = await Notifications.count({
      where: {
        readStatus: false,
        userId: req.user.id,
      },
    });
    res.status(200).send({
      status: "success",
      data: data,
    });
  } catch (error) {
    next(error);
  }
}
