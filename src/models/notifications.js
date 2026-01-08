"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Notifications extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
  }
  Notifications.init(
    {
      serviceRequestId: DataTypes.STRING,
      path: DataTypes.STRING,
      userId: DataTypes.INTEGER,
      title: DataTypes.TEXT,
      subTitle: DataTypes.TEXT,
      readStatus: DataTypes.BOOLEAN,
      admin: DataTypes.BOOLEAN,
      image: DataTypes.TEXT,
      type: DataTypes.STRING,
      note: DataTypes.TEXT,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Notifications",
      paranoid: true,
    }
  );

  return Notifications;
};
