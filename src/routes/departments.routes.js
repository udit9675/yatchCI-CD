const express = require('express');
const departmentController = require("../controllers/departments.controller")
const auth = require('../middleware/auth');
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const api = express.Router();
import {
    departmentsValidation,
    userLoginValidation,
    changeStatusValidation,
    otpValidation,
    verifyOtpValidation
  } from "../validation/departments";

api.use(auth.setModule("Department"));

  api.post("/",auth.ensureAuth("Admin"),[checkSchema(departmentsValidation),validate],(departmentController.createDepartment));
  api.get("/", auth.ensureAuth("Admin"), departmentController.getDepartments);
  api.get(
    "/:id",
    auth.ensureAuth("Admin"),
    departmentController.getDepartmentById
  );
  api.patch(
    "/:id",
    auth.ensureAuth("Admin"),
    departmentController.updateDepartmentStatus
  );
  api.put(
    "/:id",
    auth.ensureAuth("Admin"),[checkSchema(departmentsValidation),validate],
    departmentController.updateDepartment
  );
  api.delete(
    "/:id",
    auth.ensureAuth("Admin"),
    departmentController.deleteDepartment
  );
  
  module.exports = api;