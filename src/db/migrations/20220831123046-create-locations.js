"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Locations", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      locationName: {
        type: Sequelize.STRING,
      },
      addressType: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      addressLine1: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      addressLine2: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      country: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      state: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      city: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      zipCode: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      googlePlaceId: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      lat: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      lng: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      contactNumber: {
        type: Sequelize.STRING,
      },
      email: {
        type: Sequelize.STRING,
      },
      locationImage: {
        type: Sequelize.STRING,
        defaultValue: "images/avatar/default-avatar.png",
      },
      createdBy: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      updatedBy: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      createdAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      status: {
        defaultValue: "Active",
        type: Sequelize.STRING,
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("Locations");
  },
};
