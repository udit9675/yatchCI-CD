"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class SupportLogs extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate() {
            
        }
    }
    SupportLogs.init(
        {
            supportId: DataTypes.INTEGER,
            message: DataTypes.TEXT,
            createdBy: DataTypes.STRING,
            updatedBy: DataTypes.STRING,
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE,
            status: DataTypes.STRING,
        },
        {
            sequelize,
            modelName: "SupportLogs",
            paranoid: true,
        }
    );

    return SupportLogs;
};
