module.exports = (sequelize, DataTypes) => {
  const QualityMaster = sequelize.define(
    "quality_master",
    {
      Product_Quality_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Product_Quality_Name: {
        type: DataTypes.STRING(100),
      },
      Description: {
        type: DataTypes.STRING(255),
      },
      Org_Code: {
        type: DataTypes.STRING(100),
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

  return QualityMaster;
};
