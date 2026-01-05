module.exports = (sequelize, DataTypes) => {
  const QuantityUnitMaster = sequelize.define(
    "quantity_unit_masters",
    {
      Qty_Unit_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Qty_Unit_Name: {
        type: DataTypes.STRING(255),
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
        allowNull: true,
      },
    },
    {
      timestamps: true,
    }
  );

  return QuantityUnitMaster;
};
