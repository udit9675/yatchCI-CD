'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ApplicationModules extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
    }
  }
  ApplicationModules.init({
    moduleName: DataTypes.STRING,
    read: DataTypes.STRING,
    write: DataTypes.STRING,
    all: DataTypes.STRING,
    global: DataTypes.STRING,
    note: DataTypes.STRING,
    createdBy: DataTypes.STRING,
    updatedBy: DataTypes.STRING,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    status: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'ApplicationModules',
    paranoid: true
  });

  ApplicationModules.beforeCreate(async (data, options) => {
    data.createdAt = new Date();
  });

  ApplicationModules.beforeUpdate(async (data, options) => {
      data.updatedAt = new Date();
  });
  return ApplicationModules;
};