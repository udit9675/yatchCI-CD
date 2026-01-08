const express = require("express");
const locationController = require("../controllers/locations.controller");
const auth = require("../middleware/auth");
const { checkSchema } = require("express-validator");
import validate from "../middleware/validation";
const api = express.Router();
const multer = require("multer");
import fs from "fs";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(global.config.locationImageUploadPath, { recursive: true });
    return cb(null, global.config.locationImageUploadPath);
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

api.use(auth.setModule("Location"));

api.post(
  "/",
  auth.ensureAuth("Admin", "User", "Staff"),
  upload.single("locationImage"),
  locationController.createLocation
);
api.get(
  "/",
  auth.ensureAuth("Admin", "User", "Staff","YachtOwner"),
  locationController.getLocations
);
api.get(
  "/:id",
  auth.ensureAuth("Admin", "User", "Staff", "YachtOwner"),
  locationController.getLocationById
);
api.patch(
  "/:id",
  auth.ensureAuth("Admin", "User"),
  locationController.updateLocationByStatus
);
api.put(
  "/:id",
  auth.ensureAuth("Admin", "User", "Staff"),
  upload.single("locationImage"),
  locationController.updateLocations
);
api.delete(
  "/:id",
  auth.ensureAuth("Admin", "User"),
  locationController.deleteLocation
);

module.exports = api;
