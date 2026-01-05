module.exports = (sequelize, DataTypes) => {
  const AddopQuestionMaster = sequelize.define(
    "addop_question_master",
    {
      Addop_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      User_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      Addop_Question_By_Farmer: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
        unique: true, // 🚀 ensures unique questions
      },

      Is_Not_Resolved: {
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

  return AddopQuestionMaster;
};
