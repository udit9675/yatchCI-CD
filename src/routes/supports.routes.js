const express = require("express");
const api = express.Router();
const auth = require("../middleware/auth");
const supportController = require("../controllers/supports.controller");

api.use(auth.setModule("Support"));
api.post(
  "/",
  auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"),
  supportController.createSupport
);
api.get(
  "/",
  auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"),
  supportController.getSupport
);
api.get(
  "/:id",
  auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"),
  supportController.getSupportById
);
api.put(
  "/:id",
  auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"),
  supportController.updateSupportById
);
api.patch(
  "/:id",
  auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"),
  supportController.updateSupportStatusById
);
api.delete(
  "/:id",
  auth.ensureAuth("Admin", 'Users', "YachtOwner","Staff"),
  supportController.deleteSupportById
);

module.exports = api;
