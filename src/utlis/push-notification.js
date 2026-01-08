const firebase = require("firebase-admin");
const { sequelize, Notifications, UsersFcmTokens } = require("../models");
const serviceAccount = require("../config/firebase-secret.json");
import { Op } from "sequelize";
const axios = require("axios");
import logger from "../config/winston";
const { GoogleAuth } = require("google-auth-library");

export async function getAccessToken() {
  const auth = new GoogleAuth({
    credentials: serviceAccount,
    scopes: ["https://www.googleapis.com/auth/cloud-platform"],
  });
  const client = await auth.getClient();
  const accessToken = await client.getAccessToken();
  return accessToken.token;
}

firebase.initializeApp({
  credential: firebase.credential.cert(serviceAccount),
});

// ===============>Function of Send Push Notifications and return Promise: a message ID string.<================
export async function pushNotification(tokens, payload) {
  const messages = tokens.map((token) => ({
    message: {
      token: token,
      notification: {
        title: payload.title,
        body: payload.subTitle,
        // sound: "default",
      },
      data: payload.data, // Optional
    },
  }));

  try {
    const response = await Promise.all(
      messages.map(async (message) => {
        try {
          const accessToken = await getAccessToken(); // Retrieve access token
          const axiosResponse = await axios.post(
            "https://fcm.googleapis.com/v1/projects/yacht-on-88842/messages:send",
            message,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + accessToken,
              },
            }
          );
          console.log(axiosResponse.data);
          logger.info(JSON.stringify({
            status: "true",
            date: new Date(),
            data: axiosResponse.data
          }));
          return axiosResponse.data;
        } catch (error) {
          console.error("Error sending message:", error.message);
          throw error;
        }
      })
    );
  } catch (error) {
    console.error("Error sending messages:", error);
  }
}
//===========================> Create Notification <================================
export function createNotification(data) {
  return new Promise(async (resolve, reject) => {
    Notifications.create(data)
      .then(async (doc) => {
        let token = [
          "cEZxBFY5TkesxDXZRun-fQ:APA91bHlllvQ5mvsDbxYKbnDJPBTX8URU5zhHISRmxeS5g8IeTrl1ooS215eNHmgOrvovhsV_t25kxxjLRJ0bIrnr8EtCopVUwQFIuyHRNonEeQscCQgNDftzf0CDGZHcAS8p971GugQ",
        ];

        if (token.length > 0)
          await pushNotification(token, doc)
            .then(() => {
              resolve(doc);
            })
            .catch((e) => {
              reject(e);
            });
      })
      .catch((e) => {
        reject(e);
      });
  });
}



export async function sendPushNotification(data) {
  return new Promise(async (reject, resolve) => {
    let token = [];
    var user = await getFcmTokenByUserID(data.userId);
    if (user) {
      token.push(user?.fcmToken);
    }

    if (token.length > 0)
      await pushNotification(token, data)
        .then((doc) => {
          resolve(doc);
        })
        .catch((e) => {
          reject(e);
        });
  });
}


export async function getFcmTokenByUserID(userId) {
  let query = {};
  //// Get only Active and Inactive record
  query["where"] = {
    status: {
      [Op.or]: ["Active"],
    },
    userId: userId,
  };
  //// Select attributes
  query["attributes"] = ["id", "userId", "fcmToken"];
  let data = await UsersFcmTokens.findOne(query);

  data = JSON.stringify(data);
  data = JSON.parse(data);
  return data;
}