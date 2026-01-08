const express = require("express");
const chatController = require("../controllers/chats.controller");
const auth = require("../middleware/auth");
const api = express.Router();

const multer = require("multer");
import fs from "fs";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(global.config.chatImageUploadPath, { recursive: true });
    return cb(null, global.config.chatImageUploadPath);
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

const upload = multer({ storage: storage });

api.use(auth.setModule("Chat"));

api.post(
  "/",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  upload.single("file"),
  chatController.createChat
);

api.post(
  "/room",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  chatController.createChatRoom
);

api.get(
  "/unreadchat-count",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  chatController.unreadChatCount
);

api.get(
  "/room",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  chatController.getAllUserChatRooms
);

api.get(
  "/room/:roomId",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  chatController.getChatByRoomId
);

api.delete(
  "/:chatId",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  chatController.deleteChatByChatId
);

api.delete(
  "/room/:roomId",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  chatController.deleteChatByRoomId
);

api.post(
  "/upload-file",
  auth.ensureAuth("YachtOwner", "Admin", "Staff"),
  upload.single("file"),
  chatController.uploadFile
);

module.exports = api;
