module.exports = (sequelize, DataTypes) => {
  const VarietyRequest = sequelize.define(
    "VarietyRequest",
    {
      Variety_Request_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Crop_ID: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      requested_variety_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      requested_by: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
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
      tableName: "variety_requests",
      timestamps: true, // agar sirf created_at chahiye aur updated_at nahi
    }
  );
  return VarietyRequest;
};
