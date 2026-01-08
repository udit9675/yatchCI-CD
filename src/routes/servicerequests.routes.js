const express = require('express');
const serviceRequestController = require("../controllers/servicerequests.controller")
const auth = require("../middleware/auth");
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

api.use(auth.setModule('ServiceRequest'));

api.get("/", auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"), serviceRequestController.getServiceRequests);

api.get(
  "/:id",
  auth.ensureAuth("Admin", 'Users', "Staff","YachtOwner"),
  serviceRequestController.getServiceRequestById
);
api.post("/", auth.ensureAuth("Admin", "Users","YachtOwner","Staff"), (serviceRequestController.createServiceRequest));
api.patch(
  "/:id",
  auth.ensureAuth("Admin","User"),
  serviceRequestController.updateServiceRequestStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin", "User", "Staff", "YachtOwner"),
  serviceRequestController.updateServiceRequest
);
api.delete(
  "/:id",
  auth.ensureAuth("Admin","User"),
  serviceRequestController.deleteServiceRequest
);
api.post(
  "/assign-to-staff",
  auth.ensureAuth("Admin","User"),
  serviceRequestController.assignToStaffServiceRequest
);
api.put(
  "/un-assign-to-staff/:id",
  auth.ensureAuth("Admin","User"),
  serviceRequestController.unAssignToStaffServiceRequest
);

module.exports = api;