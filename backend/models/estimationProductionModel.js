module.exports = (sequelize, DataTypes) => {
  const EstimationProduction = sequelize.define(
    "Estimation_Production_master",
    {
      Estimation_Production_ID: {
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
      Year_Season_ID: {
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
      Area: {
        type: DataTypes.FLOAT,
      },
      Qty_Unit_ID: {
        type: DataTypes.INTEGER,
      },
      Area_Unit_ID: {
        type: DataTypes.INTEGER,
      },
      Estimation_Production_From: {
        type: DataTypes.FLOAT,
      },
      Estimation_Production_To: {
        type: DataTypes.FLOAT,
      },
      Actual_Production: {
        type: DataTypes.FLOAT,
      },
      Self_Consumption: {
        type: DataTypes.FLOAT,
      },
      Sell_Qty: {
        type: DataTypes.FLOAT,
      },
      Available_Surpluss: {
        type: DataTypes.FLOAT,
      },
      Remarks: {
        type: DataTypes.STRING,
      },
      Rate: {
        type: DataTypes.FLOAT,
      },
      Review_Completed: {
        type: DataTypes.TINYINT(1),
        defaultValue: 0,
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

  return EstimationProduction;
};
