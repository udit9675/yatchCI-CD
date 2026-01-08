const express = require('express');
const serviceController = require("../controllers/services.controller")
const auth = require('../middleware/auth');
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const api = express.Router();
const multer = require("multer");
import fs from "fs";

import {
    userValidation,
    userLoginValidation,
    changeStatusValidation,
    otpValidation,
    verifyOtpValidation
  } from "../validation/users";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(global.config.serviceImageUploadPath, { recursive: true });
    return cb(null, global.config.serviceImageUploadPath);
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
api.use(auth.setModule('Service'));
api.post("/", auth.ensureAuth("Admin", "Users","Staff"), upload.single("serviceImage"), (serviceController.createService));
api.get("/", auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"), serviceController.getServices);

api.get(
  "/:id",
  auth.ensureAuth("Admin", 'Users', "Staff","YachtOwner"),
  serviceController.getServiceById
);
api.patch(
  "/:id",
  auth.ensureAuth("Admin","User"),
  serviceController.updateServiceStatus
);
api.put(
  "/:id",
  upload.single("serviceImage"), 
  auth.ensureAuth("Admin","User"),
  serviceController.updateService
);
api.delete(
  "/:id",
  auth.ensureAuth("Admin","User"),
  serviceController.deleteService
);

module.exports = api;