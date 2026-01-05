module.exports = (sequelize, DataTypes) => {
  const YearSeasonMaster = sequelize.define(
    "year_season_master",
    {
      Year_Season_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Year: {
        type: DataTypes.INTEGER,
      },
      Season_ID: {
        type: DataTypes.INTEGER,
      },
      Description: {
        type: DataTypes.STRING(255),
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

  return YearSeasonMaster;
};
