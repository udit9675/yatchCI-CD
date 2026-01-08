import express from "express";
import morgan from "morgan";
import * as path from "path";
var cors = require("cors");
import logger from "./config/winston";
import dataFilter from "./middleware/filter";
import moment from "moment";
const { I18n } = require("i18n");
const app = express();

require("dotenv").config();
/* Cors middelware */
app.use(cors());

/* Express middelware */
app.use((req, res, next) => {
  res.header("Cache-Control", "private, no-cache, no-store, must-revalidate");
  res.header("Expires", "-1");
  res.header("Pragma", "no-cache");
  next();
});

/* system out middelware */
app.use(morgan("dev"));

app.use("/public", express.static(path.join(__dirname, "../public")));

// Set Global Variable
if (process.env.APP_ENV === "prod") {
  global.config = require("./config/config.prod");
} else {
  global.config = require("./config/config.prod");
}

/* express middelware for body requests */
app.use(
  express.json({
    limit: "50mb",
  })
);

app.use(express.urlencoded({ extended: true }));

app.use(express.urlencoded({ extended: false }));

app.set("etag", false);

// Apply GET api Filter Data
app.use(dataFilter);

//  Set Language
export const i18n = new I18n({
  locales: ["en", "fr"],
  directory: path.join(__dirname, "transaltion"),
  defaultLocale: "en",
  // enable object notation
  objectNotation: true,
  header: "locale",
});
app.use(i18n.init);

/* Routes*/
// Set Global Variable
if (process.env.APP_ENV === "prod") {
  app.use("/", require("./routes/index.routes"));
} else {
  app.use("/api", require("./routes/index.routes"));
}

app.get("/*", (req, res) => {
  res.status(404).send("We couldn't find the endpoint you were looking for!");
});



/* Error handler (next) */
app.use(function (err, req, res, next) {
  if (err === "AccessDenied") {
    res.status(403).send({ status: "error", message: "Access Denied!" });
  }

  logger.error(err);
  res.statusMessage = err;
  res.status(500).send({
    status: "error",
    message: "Server error, Something wents wrong!",
    error: err,
  });
});

export default app;
