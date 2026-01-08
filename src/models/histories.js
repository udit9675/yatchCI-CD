"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Histories extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Users, statuses }) {
      this.hasOne(Users, {
        foreignKey: "id",
        sourceKey: "createdBy",
        as: "createBy",
      });
      // this.hasOne(statuses, {
      //   foreignKey: "statusId",
      //   sourceKey: "statusId",
      //   as: "statusDetail",
      // });
    }
  }
  Histories.init(
    {
      serviceRequestId: DataTypes.INTEGER,
      assignStatus: DataTypes.STRING,
      comment: DataTypes.STRING,
      serviceType: DataTypes.STRING,
      note: DataTypes.STRING,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Histories",
      paranoid: true,
    }
  );
  return Histories;
};
