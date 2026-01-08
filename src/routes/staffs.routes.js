const express = require("express");
const StaffsController = require("../controllers/staffs.controller");
const auth = require("../middleware/auth");
const api = express.Router();
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const multer = require("multer");
import fs from 'fs'

import {
  userValidation,
  changeStatusValidation,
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

api.use(auth.setModule("Staff"));

api.post(
  "/",
  auth.ensureAuth("Admin", "User"),
  [checkSchema(userValidation), validate],
  StaffsController.createStaff
);

api.delete("/:id", auth.ensureAuth("Admin", "User"), StaffsController.deleteStaff);
api.get("/", auth.ensureAuth("Admin", "User","Staff"), StaffsController.getStaffs);
api.get(
  "/:id",
  auth.ensureAuth("Admin", "Staff", "User"),
  StaffsController.getStaffById
);

api.patch(
  "/:id",
  auth.ensureAuth("Admin","User"),
  [checkSchema(changeStatusValidation), validate],
  StaffsController.updateStaffStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin","User","Staff"),
  // [checkSchema(userEditValidation), validate],
  upload.single("image"),
  StaffsController.updateStaff
);
module.exports = api;
