"use strict";
const { Model } = require("sequelize");
import PasswordHashing from "../utlis/password-hashing";

module.exports = (sequelize, DataTypes) => {
  class Users extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Roles,AssignUsers }) {
      this.hasOne(Roles, {
        foreignKey: "id",
        sourceKey: "userRole",
      });
      this.hasMany(AssignUsers, {
        foreignKey: "userId",
        sourceKey: "id",
        as:"assignUserDetails"
      });
    }
  }
  Users.init(
    {
      userId: DataTypes.STRING,
      googleId: DataTypes.STRING,
      appleId: DataTypes.STRING,
      firstName: DataTypes.STRING,
      lastName: DataTypes.STRING,
      emailAddress: DataTypes.STRING,
      emailVarified: DataTypes.BOOLEAN,
      phoneNumber: DataTypes.BIGINT,
      phoneVarified: DataTypes.BOOLEAN,
      userPassword: DataTypes.STRING,
      age: DataTypes.INTEGER,
      gender: DataTypes.STRING,
      otpCode: DataTypes.INTEGER,
      otpExpire: DataTypes.INTEGER,
      startDate: DataTypes.STRING,
      endDate: DataTypes.STRING,
      token: DataTypes.STRING,
      lastLogin: DataTypes.DATE,
      dateOfBirth: DataTypes.STRING,
      userRole: DataTypes.INTEGER,
      userType: DataTypes.STRING,
      userAvatar: DataTypes.STRING,
      isOnline:DataTypes.BOOLEAN,
      offlineTime:DataTypes.DATE,
      status: DataTypes.STRING,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "Users",
      paranoid: true,
    }
  );

  Users.beforeCreate(async (user, options) => {
    const hashedPassword = await PasswordHashing.hash(user.userPassword);
    user.userPassword = hashedPassword;
    user.createdAt = new Date();
  });

  Users.beforeUpdate(async (user, options) => {
    if (user.userPassword) {
      const hashedPassword = await PasswordHashing.hash(user.userPassword);
      user.userPassword = hashedPassword;
    }
    user.updatedAt = new Date();
  });

  return Users;
};
