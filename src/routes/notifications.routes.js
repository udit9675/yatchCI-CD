const express = require("express");
const notificationController = require("../controllers/notifications.controller");
const auth = require("../middleware/auth");

const api = express.Router();
const multer = require("multer");
import fs from "fs";


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(global.config.notificationImageUploadPath, { recursive: true });
    return cb(null, global.config.notificationImageUploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    let ext = file.originalname.substring(
      file.originalname.lastIndexOf("."),
      file.originalname.length
    );
    cb(null, uniqueSuffix + ext);
  },
});

api.use(auth.setModule("Notification"));
const upload = multer({ storage: storage });



api.get(
  "/count",
  auth.ensureAuth("Admin", "User","YachtOwner"),
  notificationController.unreadCountNotification
);

api.post(
  "/",
  auth.ensureAuth("Admin", "User"),
    upload.single("image"),
  notificationController.createNotification
);
api.get(
  "/",
  auth.ensureAuth("Admin", "User", "YachtOwner"),
  notificationController.getNotifications
);
api.get(
  "/:id",
  auth.ensureAuth("Admin", "User", "YachtOwner"),
  notificationController.getNotificationById
);
api.patch(
  "/:id",
  auth.ensureAuth("Admin", "User"),
  notificationController.updateNotificationByStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin", "User"),
  upload.single("image"),
  notificationController.updateNotification
);
api.delete(
  "/:id",
  auth.ensureAuth("Admin", "User","Staff"),
  notificationController.deleteNotification
);
api.delete(
  "/delete-all/:id",
  auth.ensureAuth("Admin", "User","Staff"),
  notificationController.deleteNotificationByUserId
);

api.patch(
  "/read-notification/:id",
  auth.ensureAuth("Admin", "User", "YachtOwner"),
  notificationController.readNotificationById
);
api.put(
  "/read-notification/:userId",
  auth.ensureAuth("Admin", "User", "YachtOwner"),
  notificationController.readAllNotification
);

module.exports = api;
