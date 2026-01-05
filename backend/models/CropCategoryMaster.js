module.exports = (sequelize, DataTypes) => {
  const CropCategoryMaster = sequelize.define(
    "crop_category_master",
    {
      Crop_Stages_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },

      Crop_Category_Name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      Sort_Order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      Crop_Category_Image: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      Crop_Category_Description: {
        type: DataTypes.TEXT("long"),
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
      },
    },
    {
      timestamps: true,
    }
  );

  return CropCategoryMaster;
};
