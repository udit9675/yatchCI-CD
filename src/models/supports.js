"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class Supports extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate({ Users }) {
            this.hasOne(Users, {
                foreignKey: "id",
                sourceKey: "userId",
                as: "userDetail",
            });
        }
    }
    Supports.init(
        {
            userId: DataTypes.INTEGER,
            supportGenrateId: DataTypes.STRING,
            title: DataTypes.TEXT,
            message: DataTypes.TEXT,
            supportStatus: DataTypes.STRING,
            createdBy: DataTypes.STRING,
            updatedBy: DataTypes.STRING,
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE,
            status: DataTypes.STRING,
        },
        {
            sequelize,
            modelName: "Supports",
            paranoid: true,
        }
    );

    return Supports;
};
