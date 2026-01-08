"use strict";
import PasswordHashing from "../../utlis/password-hashing";

async function hashedPassword() {
  let hash = await PasswordHashing.hash("123456789");
  return hash;
}

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert(
      "Users",
      [
        {
          userId: "SA0001",
          firstName: "Super",
          lastName: "Admin",
          emailAddress: "dev.spirehubs@gmail.com",
          emailVarified: true,
          phoneNumber: 9876543210,
          phoneVarified: true,
          userPassword: await hashedPassword(),
          otpCode: null,
          token: null,
          lastLogin: null,
          userRole: 0,
          userType: "Admin",
          status: "Active",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId: "SA0002",
          firstName: "JK",
          lastName: "Tyagi",
          emailAddress: "yatchon@admin.com",
          emailVarified: true,
          phoneNumber: 9876543218,
          phoneVarified: true,
          userPassword: await hashedPassword(),
          otpCode: null,
          token: null,
          lastLogin: null,
          userRole: 0,
          userType: "Admin",
          status: "Active",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("Users", null, {});
  },
};
