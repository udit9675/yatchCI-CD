const express = require("express");
const yachtOwnerController = require("../controllers/yachtowners.controller");
const auth = require("../middleware/auth");
const api = express.Router();
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const multer = require("multer");
import fs from 'fs'

import {
  userValidation,
  userLoginValidation,
  changeStatusValidation,
  otpValidation,
  verifyOtpValidation,
  yachtOwnerValidation,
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

api.use(auth.setModule("YachtOwner"));

api.post(
  "/login",
  [checkSchema(userLoginValidation), validate],
  yachtOwnerController.logInYachtOwner
);
api.post(
  "/login-with-google",
  yachtOwnerController.logInWithGoogleToken
);
api.post("/login-with-apple", yachtOwnerController.logInWithAppleToken);

api.get(
  "/me",
  auth.ensureAuth("YachtOwner"),
  yachtOwnerController.checkYachtOwnerStatus
);

api.post(
  "/",
  auth.ensureAuth("Admin", "User"),
  [checkSchema(userValidation), validate],
  yachtOwnerController.createYachtOwner
);

api.post(
  "/signup",
  [checkSchema(yachtOwnerValidation), validate],
  yachtOwnerController.SignUpYachtOwner
);

api.delete("/:id", auth.ensureAuth("Admin", "User"), yachtOwnerController.deleteYachtOwner);
api.get("/", auth.ensureAuth("Admin", "User","Staff"), yachtOwnerController.getYachtOwners);
api.get(
  "/:id",
  auth.ensureAuth("Admin", "Staff", "User"),
  yachtOwnerController.getYachtOwnerById
);

api.patch(
  "/:id",
  auth.ensureAuth("Admin","User"),
  [checkSchema(changeStatusValidation), validate],
  yachtOwnerController.updateYachtOwnerStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin","User","Staff"),
  // [checkSchema(userEditValidation), validate],
  upload.single("userAvatar"),
  yachtOwnerController.updateYachtOwner
);
module.exports = api;
