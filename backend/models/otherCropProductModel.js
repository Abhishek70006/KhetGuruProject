module.exports = (sequelize, DataTypes) => {
  const OtherCropProduction = sequelize.define(
    "Other_Crop_Production",
    {
      Other_Crop_Production_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Org_Code: {
        type: DataTypes.STRING(250),
      },
      User_ID: {
        type: DataTypes.INTEGER,
      },
      Year: {
        type: DataTypes.INTEGER,
      },
      Month_ID: {
        type: DataTypes.INTEGER,
      },
      Weak_ID: {
        type: DataTypes.INTEGER,
      },
      Crop_ID: {
        type: DataTypes.INTEGER,
      },
      Variety_ID: {
        type: DataTypes.INTEGER,
      },
      Product_Quality_ID: {
        type: DataTypes.INTEGER,
      },
      Available_Qty: {
        type: DataTypes.FLOAT,
      },
      Qty_Unit_ID: {
        type: DataTypes.INTEGER,
      },
      No_Of_Weak: {
        type: DataTypes.INTEGER,
      },
      Rate: {
        type: DataTypes.FLOAT,
      },
      Review_Completed: {
        type: DataTypes.TINYINT(1),
        defaultValue: 0,
      },
      Remarks: {
        type: DataTypes.STRING,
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

  return OtherCropProduction;
};
