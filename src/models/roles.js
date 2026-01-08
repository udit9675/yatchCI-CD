"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Roles extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Departments }) {
      this.hasOne(Departments, {
        foreignKey: "Id",
        sourceKey: "departmentID",
      });
    }
  }
  Roles.init(
    {
      roleName: DataTypes.STRING,
      departmentID: DataTypes.INTEGER,
      accessIDs: DataTypes.STRING,
      note: DataTypes.STRING,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Roles",
      paranoid: true,
    }
  );
  return Roles;
};
