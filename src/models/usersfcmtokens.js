"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class UsersFcmTokens extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Users }) {
      this.hasOne(Users, {
        foreignKey: "Id",
        sourceKey: "userId",
        as: "users",
      });
    }
  }
  UsersFcmTokens.init(
    {
      userId: DataTypes.INTEGER,
      fcmToken: DataTypes.TEXT,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "UsersFcmTokens",
      paranoid: true,
    }
  );

  return UsersFcmTokens;
};
