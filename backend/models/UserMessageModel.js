module.exports = (sequelize, DataTypes) => {
  const UserMessage = sequelize.define(
    "user_message",
    {
      User_Message_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Message_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      Org_Code: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      User_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      Is_Read: {
        type: DataTypes.TINYINT(1),
        defaultValue: 0,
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

  return UserMessage;
};
