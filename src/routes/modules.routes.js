const express = require('express');
const moduleController = require("../controllers/modules.controller")
const auth = require('../middleware/auth');
const api = express.Router();

api.use(auth.setModule('Module'));
api.get("/", auth.ensureAuth("Admin"), moduleController.getModules);

module.exports = api;