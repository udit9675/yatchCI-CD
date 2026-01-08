"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Notifications", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      serviceRequestId: {
        type: Sequelize.STRING,
        defaultValue:null
      },
      path: {
        type: Sequelize.STRING,
        defaultValue:null
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull:false
      },
      title: {
        type: Sequelize.TEXT,
        defaultValue:null
      },
      subTitle: {
        type: Sequelize.TEXT,
        defaultValue:null
      },
      readStatus: {
        type: Sequelize.BOOLEAN,
        defaultValue:false
      },
      admin: {
        type: Sequelize.BOOLEAN,
        defaultValue:false
      },
      image: {
        type: Sequelize.TEXT,
        defaultValue:null
      },
      type: {
        type: Sequelize.STRING,
        defaultValue:null
      },
      note: {
        type: Sequelize.TEXT,
        defaultValue:null
      },
      status: {
        type: Sequelize.STRING,
        defaultValue: "Active",
      },
      createdBy: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      updatedBy: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("Notifications");
  },
};
