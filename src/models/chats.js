"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Chats extends Model {
    static associate({ Users }) {
      this.hasOne(Users, {
        foreignKey: "id",
        sourceKey: "author",
        as: "autherDetail",
      });
    }
  }
  Chats.init(
    {
      message: DataTypes.TEXT,
      file: DataTypes.TEXT,
      fileType:DataTypes.STRING,
      userId: DataTypes.STRING,
      chatRoomId: DataTypes.STRING,
      deliveryTimestamp: DataTypes.DATE,
      seen: DataTypes.BOOLEAN,
      seenTimestamp: DataTypes.DATE,
      author: DataTypes.STRING,
      createdBy: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
      deletedAt: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Chats",
      paranoid: true,
    }
  );
  return Chats;
};
