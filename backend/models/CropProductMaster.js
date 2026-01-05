module.exports = (sequelize, DataTypes) => {
  const CropProductMaster = sequelize.define(
    "crop_product_master",
    {
      Crop_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Crop_Category_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      Crop_Name: {
        type: DataTypes.STRING(100),
        allowNull: false,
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
      },
    },
    {
      timestamps: true,
    }
  );

  return CropProductMaster;
};
