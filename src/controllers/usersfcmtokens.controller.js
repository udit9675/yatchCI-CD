const { sequelize, UsersFcmTokens } = require("../models");
import { Op } from "sequelize";


// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>CURD API OF NOTIFICATIONS>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

// ====================>Create User FCM Token Api<=====================
export async function createUserFcmToken(req, res, next) {
  try {
    req.body.createdBy = req.user.id;
    let data = await UsersFcmTokens.findOne({
      where: {
        userId: req.user.id,
      },
    });
    if (data) {
      let updateToken = await UsersFcmTokens.update(req.body, {
        where: { userId: req.user.id },
      });
      return res.status(201).send({
        status: "success",
        message: res.__("userFcmToken.create"),
        data: updateToken,
      });
    }
    req.body.userId = req.user.id;
    let createToken = await UsersFcmTokens.create(req.body);
    res.status(201).send({
      status: "success",
      message: res.__("userFcmToken.create"),
      data: createToken,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

// ====================>Delete User FCM Token Api<=====================
export async function deleteUserFcmToken(req, res, next) {
  try {
    let data = await UsersFcmTokens.destroy({
      where: {
        userId: req.user.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("userFcmToken.deleted"),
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
