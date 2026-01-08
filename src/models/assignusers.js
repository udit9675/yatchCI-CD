"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AssignUsers extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Users,ServiceRequests }) {
      this.hasOne(Users, {
        foreignKey: "id",
        sourceKey: "userId",
        as: "staffDetail",
      });
      this.hasOne(ServiceRequests, {
        foreignKey: "id",
        sourceKey: "serviceRequestId",
        as: "serviceRequestDetail",
      });
    }
  }
  AssignUsers.init(
    {
      serviceRequestId: DataTypes.INTEGER,
      userId: DataTypes.INTEGER,
      createdBy: DataTypes.STRING,
      updatedBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "AssignUsers",
      paranoid: false,
    }
  );
  return AssignUsers;
};
