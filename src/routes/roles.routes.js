const express = require('express');
const roleController = require("../controllers/roles.controller")
const auth = require('../middleware/auth');
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const api = express.Router();

import {
    userValidation,
    userLoginValidation,
    changeStatusValidation,
    otpValidation,
    verifyOtpValidation
  } from "../validation/users";


api.use(auth.setModule('Role'));

api.post("/",auth.ensureAuth("Admin"), (roleController.createRole));
api.get("/", auth.ensureAuth("Admin"), roleController.getRoles);
api.get(
  "/department/:departmentID",
  auth.ensureAuth("Admin"),
  roleController.getRolesByDepartmentId
);
api.get(
  "/:id",
  auth.ensureAuth("Admin"),
  roleController.getRoleById
);
api.patch(
  "/:id",
  auth.ensureAuth("Admin"),
  roleController.updateRoleStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin"),
  roleController.updateRole
);
api.delete(
  "/:id",
  auth.ensureAuth("Admin"),
  roleController.deleteRole
);

module.exports = api;