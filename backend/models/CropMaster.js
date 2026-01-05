module.exports = (sequelize, DataTypes) => {
  const CropMaster = sequelize.define(
    "crop_master",
    {
      Crop_list_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Crop_ID: {
        type: DataTypes.INTEGER,
        allowNull: true,
        unique: true,
      },
      Crop_Name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      Crop_Description: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      Crop_Image: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      Is_Active: {
        type: DataTypes.TINYINT(1),
        defaultValue: 1,
      },
      Add_By_User: {
        type: DataTypes.STRING(100),
        allowNull: true,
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

  return CropMaster;
};
