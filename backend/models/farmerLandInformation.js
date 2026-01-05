module.exports = (sequelize, DataTypes) => {
  const FarmerLandInformation = sequelize.define(
    "farmer_land_information",
    {
      Land_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      User_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      Land_Name: {
        type: DataTypes.STRING(150), // name of the land/plot
        allowNull: false,
      },
      Land_Area: {
        type: DataTypes.DECIMAL(10, 2), // e.g., 12.50
        allowNull: false,
      },
      Area_Unit_ID: {
        type: DataTypes.INTEGER, // e.g., "Acre", "Hectare", "Bigha"
        allowNull: false,
      },
      Latitude: {
        type: DataTypes.DECIMAL(10, 8), // e.g., 27.12345678
        allowNull: true,
      },
      Longitude: {
        type: DataTypes.DECIMAL(11, 8), // e.g., 77.12345678
        allowNull: true,
      },
      Is_Active: {
        type: DataTypes.TINYINT(1),
        defaultValue: 1,
      },
      Add_By_User: {
        type: DataTypes.STRING(100),
      },
      Update_By_User: {
        type: DataTypes.STRING(100),
      },
    },
    {
      timestamps: true, // createdAt & updatedAt
    }
  );

  return FarmerLandInformation;
};
