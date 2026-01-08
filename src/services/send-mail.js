import nodemailer from "nodemailer";
import handlebars from "handlebars";
import fs from "fs";
const path = require("path");

async function sendMail(emailData, replacements, htmlFileName = null) {
  try {
    const appRoot = path.resolve(__dirname);

    let readHTMLFile = function (path) {
      return new Promise((resolve, reject) => {
        fs.readFile(path, { encoding: "utf-8" }, function (err, html) {
          if (err) {
            reject(err);
          } else {
            resolve(html);
          }
        });
      });
    };

    htmlFileName = (htmlFileName) ? htmlFileName : 'send-otp.html'

    let filePath = appRoot + "/mail-templates/" + htmlFileName;


    let html = await readHTMLFile(filePath);

    var template = handlebars.compile(html);

    var htmlsend = template(replacements);

    let transporter = nodemailer.createTransport({
      sendmail: true,
      newline: "unix",
      path: "/usr/sbin/sendmail",
    });
    const mail = await transporter.sendMail({
      from: process.env.MAIL_FROM_ADDRESS || "sender@example.com",
      to: emailData.to,
      subject: emailData.subject,
      html: htmlsend,
    });
  } catch (err) {
    //next(err);
  }
}

export default sendMail;
