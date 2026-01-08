const express = require("express");
const api = express.Router();

api.use("/users", require("./users.routes"));
api.use("/departments", require("./departments.routes"));
api.use("/modules", require("./modules.routes"));
api.use("/roles", require("./roles.routes"));
api.use("/staffs", require("./staffs.routes"));
api.use("/yacht-owners", require("./yachtowners.routes"));
api.use("/locations", require("./locations.routes"));
api.use("/services", require("./services.routes"));
api.use("/service-requests", require("./servicerequests.routes"));
api.use("/notifications", require("./notifications.routes"));
api.use("/supports", require("./supports.routes"));
api.use("/fcm-token", require("./usersfcmtokens.routes"));
api.use("/chats", require("./chats.routes"));

module.exports = api;
