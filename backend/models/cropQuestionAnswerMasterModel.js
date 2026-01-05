module.exports = (sequelize, DataTypes) => {
  const CropQuestionAnswerMaster = sequelize.define(
    "crop_question_answer_master",
    {
      Crop_QuestionAnswer_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      Crop_list_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "crop_masters",
          key: "Crop_list_ID",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      Crop_QuestionCategory_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      
      Question_Text: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },
      Answer_Text: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },
      ImageUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      VideoUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
       Is_Addop: {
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

  return CropQuestionAnswerMaster;
};
