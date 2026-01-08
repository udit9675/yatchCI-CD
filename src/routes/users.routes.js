const express = require("express");
const UserController = require("../controllers/users.controller");
const auth = require("../middleware/auth");
const api = express.Router();
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const multer = require("multer");
import fs from "fs";
import {
  userValidation,
  userLoginValidation,
  changeStatusValidation,
  otpValidation,
  verifyOtpValidation,
  changePassword,
  forgetPassword,
  userEditValidation,
} from "../validation/users";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(global.config.userAvatarUploadPath, { recursive: true });
    return cb(null, global.config.userAvatarUploadPath);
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

api.use(auth.setModule("User"));


api.post(
  "/login",
  [checkSchema(userLoginValidation), validate],
  UserController.logInAdmin
);

api.post(
  "/",
  auth.ensureAuth("Admin"),
  [checkSchema(userValidation), validate],
  UserController.createUser
);
api.put(
  "/update-profile",
  auth.ensureAuth("Admin", "User", "Staff","YachtOwner"),
  // [checkSchema(userEditValidation), validate],
  upload.single("userAvatar"),
  UserController.updateUserProfile
);

api.get(
  "/me",
  auth.ensureAuth("Admin", "User","Staff"),
  UserController.checkUserStatus
);
api.delete("/:id", auth.ensureAuth("Admin"), UserController.deleteUser);
api.get("/", auth.ensureAuth("Admin"), UserController.getUsers);
api.get("/:id", auth.ensureAuth("Admin"), UserController.getUserById);
api.patch(
  "/:id",
  auth.ensureAuth("Admin"),
  [checkSchema(changeStatusValidation), validate],
  UserController.updateUserStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin","User","Staff"),
  // [checkSchema(userEditValidation), validate],
  upload.single("userAvatar"),
  UserController.updateUser
);

api.post(
  "/send-otp",
  [checkSchema(otpValidation), validate],
  UserController.sendOTPFn
);

api.post(
  "/verify-otp",
  [checkSchema(verifyOtpValidation), validate],
  UserController.verifyOtp
);

api.post(
  "/change-password",
  auth.ensureAuth("Admin", "Guest"),
  [checkSchema(changePassword), validate],
  UserController.changePassword
);
api.post(
  "/forget-password",
  auth.ensureAuth("Admin", "Guest"),
  [checkSchema(forgetPassword), validate],
  UserController.forgetPassword
);

module.exports = api;
