module.exports = (sequelize, DataTypes) => {
  const MasterMessage = sequelize.define(
    "master_message",
    {
      Message_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Org_Code: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      Subject: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      Message_Text: {
        type: DataTypes.TEXT,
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
      timestamps: true,
    }
  );

  return MasterMessage;
};
