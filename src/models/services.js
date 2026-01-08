"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Services extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({}) {
  
    }
  }
  Services.init(
    {
      serviceName: DataTypes.STRING,
      serviceImage: DataTypes.TEXT,
      questions: DataTypes.TEXT,
      answers: DataTypes.TEXT,
      note: DataTypes.TEXT,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Services",
      paranoid: true,
    }
  );
  return Services;
};
