'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Departments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Departments.init({
    departmentName: DataTypes.STRING,
    note: DataTypes.STRING,
    createdBy: DataTypes.STRING,
    updatedBy: DataTypes.STRING,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    status: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'Departments',
    paranoid: true
  });


  Departments.beforeCreate(async (data, options) => {
    data.createdAt = new Date();
  });

  Departments.beforeUpdate(async (data, options) => {
      data.updatedAt = new Date();
  });

  return Departments;
};