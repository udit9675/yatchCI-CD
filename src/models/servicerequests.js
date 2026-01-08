"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ServiceRequests extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({Users,Services,AssignUsers,Histories}) {
      this.hasOne(Users, {
        foreignKey: "id",
        sourceKey: "yachtOwnerId",
        as:"yachtOwnerDetail"
      });
      this.hasOne(Services, {
        foreignKey: "id",
        sourceKey: "serviceId",
        as:"serviceDetails"
      });
      this.hasMany(AssignUsers, {
        foreignKey: "serviceRequestId",
        sourceKey: "id",
        as:"assignStaffDetails"
      });
      this.hasMany(Histories, {
        foreignKey: "serviceRequestId",
        sourceKey: "id",
        as:"historiesDetails"
      });
    }
  }
  ServiceRequests.init(
    {
      yachtOwnerId: DataTypes.STRING,
      serviceId: DataTypes.STRING,
      serviceDate: DataTypes.DATE,
      serviceTime: DataTypes.STRING,
      questionAnswer: DataTypes.TEXT,
      note: DataTypes.TEXT,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "ServiceRequests",
      paranoid: true,
    }
  );
  return ServiceRequests;
};
