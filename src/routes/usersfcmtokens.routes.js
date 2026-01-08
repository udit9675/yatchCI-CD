const express = require("express");
const userFcmTokenController = require("../controllers/usersfcmtokens.controller");
const auth = require("../middleware/auth");
const api = express.Router();

api.use(auth.setModule("UserFcmToken"));

api.post(
  "/",
  auth.ensureAuth("Admin", "User","Customer","Staff"),
  userFcmTokenController.createUserFcmToken);

  
api.delete(
  "/",
  auth.ensureAuth("Admin", "User","Customer","Staff"),
  userFcmTokenController.deleteUserFcmToken);

  module.exports = api;

