"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ChatRooms extends Model {
    static associate({Users}) {
      this.hasOne(Users, {
        foreignKey: "id",
        sourceKey: "userId",
        as: "userDetail",
      });
      this.hasOne(Users, {
        foreignKey: "id",
        sourceKey: "yachtOwnerId",
        as: "yachtOwnerDetail",
      });
    }
  }
  ChatRooms.init(
    {
      userId: DataTypes.STRING,
      yachtOwnerId: DataTypes.STRING,
      type: DataTypes.STRING,
      mute: DataTypes.STRING,
      lastDateChat: DataTypes.DATE,
      createdBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      deletedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "ChatRooms",
      paranoid: true,
    }
  );
  return ChatRooms;
};
