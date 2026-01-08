const {
  sequelize,
  FollowUps,
  Leads,
  Notifications,
  AssignUsers,
  UsersFcmTokens,
} = require("../models");
import { Op } from "sequelize";
const moment = require("moment");
import { pushNotification } from "./push-notification";

//=========================>Send Push Notification To Unassign Staff<=================
export async function sendPushNotificationUnAssignStaff(data) {
  const notification = {
    title: data.title,
    subTitle: data.subTitle,
    data: {
      path: data.path,
    },
  };
  const fcmTokenData = await getFcmToken([data?.userId]);
  await pushNotification(fcmTokenData, notification);
}

//=========================>Send Push Notification To Unassign Staff<=================
export async function sendPushNotificationSingleAssignStaff(data) {
  const notification = {
    title: data.title,
    subTitle: data.subTitle,
    data: {
      path: data.path,
    },
  };
  const fcmTokenData = await getFcmToken([data?.userId]);
  await pushNotification(fcmTokenData, notification);
}

//=========================>Send Push Notification To Admin When Create Service Request<=================
export async function sendPushNotificationCreateServiceRequest(data) {
  const notification = {
    title: data.title,
    subTitle: data.subTitle,
    data: {
      path: data.path,
    },
  };
  const fcmTokenData = await getFcmToken([data?.userId]);
  await pushNotification(fcmTokenData, notification);
}

//+++++++++++++++++++++++>Function For Get Fcm Token<+++++++++++++++++++++++++
export async function getFcmToken(userId) {
  let findFcm = await UsersFcmTokens.findAll({
    where: {
      userId: {
        [Op.in]: userId,
      },
    },
  });
  findFcm = findFcm.map((ele) => ele.fcmToken);
  return findFcm;
}
