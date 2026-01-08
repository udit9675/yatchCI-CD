"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Users", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      userId: {
        type: Sequelize.STRING,
      },
      googleId: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      appleId: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      firstName: {
        type: Sequelize.STRING,
      },
      lastName: {
        type: Sequelize.STRING,
      },
      emailAddress: {
        type: Sequelize.STRING,
      },
      emailVarified: {
        type: Sequelize.BOOLEAN,
      },
      phoneNumber: {
        type: Sequelize.BIGINT,
      },
      phoneVarified: {
        type: Sequelize.BOOLEAN,
      },
      userPassword: {
        type: Sequelize.STRING,
      },
      age: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      gender: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      otpCode: {
        type: Sequelize.INTEGER,
      },
      otpExpire: {
        type: Sequelize.INTEGER,
      },
      startDate: {
        type: Sequelize.STRING,
      },
      endDate: {
        type: Sequelize.STRING,
      },
      token: {
        type: Sequelize.STRING(500),
      },
      lastLogin: {
        type: Sequelize.DATE,
      },
      dateOfBirth: {
        type: Sequelize.STRING,
      },
      userRole: {
        type: Sequelize.STRING,
        defaultValue: "User",
      },
      userType: {
        type: Sequelize.STRING,
      },
      userAvatar: {
        type: Sequelize.STRING,
        defaultValue: "images/avatar/default-avatar.png",
      },
      isOnline: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      offlineTime: {
        type: Sequelize.DATE,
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
    await queryInterface.dropTable("Users");
  },
};
