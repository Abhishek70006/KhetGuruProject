module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "user",
    {
      User_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      User_Name: {
        type: DataTypes.STRING(100),
      },
      Mobile_Number: {
        type: DataTypes.STRING(20),
      },
      Father_Name: {
        type: DataTypes.STRING(100),
      },
      Village_Town_City: {
        type: DataTypes.STRING(255),
      },
      Pin_Code: {
        type: DataTypes.STRING(100),
      },
      Email_ID: {
        type: DataTypes.STRING(50),
      },
      User_Pin: {
        type: DataTypes.STRING(50),
        defaultValue: 5314,
      },
      Role_ID: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      WhatsApp_Number: {
        type: DataTypes.STRING(20),
      },
      Max_Image_Allowed: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      Excel_Upload_Reference: {
        type: DataTypes.STRING(255),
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
      timestamps: true,
    }
  );

  return User;
};
