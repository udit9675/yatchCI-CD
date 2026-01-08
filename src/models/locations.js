"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Locations extends Model {
    static associate({}) {
    }
  }
  Locations.init(
    {
      locationName: DataTypes.STRING,
      addressType: DataTypes.STRING,
      addressLine1: DataTypes.STRING,
      addressLine2: DataTypes.STRING,
      country: DataTypes.STRING,
      state: DataTypes.STRING,
      city: DataTypes.STRING,
      zipCode: DataTypes.INTEGER,
      googlePlaceId: DataTypes.STRING,
      lat: DataTypes.STRING,
      lng: DataTypes.STRING,
      contactNumber: DataTypes.STRING,
      email: DataTypes.STRING,
      locationImage: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      createdBy: DataTypes.STRING,
      updatedAt: DataTypes.DATE,
      updatedBy: DataTypes.STRING,
      deletedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Locations",
      paranoid: true,
    }
  );
  return Locations;
};
