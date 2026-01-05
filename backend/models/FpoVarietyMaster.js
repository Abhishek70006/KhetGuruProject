module.exports = (sequelize, DataTypes) => {
  const FpoVarietyMaster = sequelize.define(
    "fpo_variety_masters",
    {
      Variety_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Crop_ID: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      Variety_Name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      Is_Active: {
        type: DataTypes.TINYINT(1),
        defaultValue: 1,
      },
      Add_By_User: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      Update_By_User: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
    },
    {
      timestamps: true,
    }
  );

  return FpoVarietyMaster;
};
