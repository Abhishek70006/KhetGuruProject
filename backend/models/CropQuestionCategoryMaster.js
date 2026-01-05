module.exports = (sequelize, DataTypes) => {
  const CropQuestionCategoryMaster = sequelize.define(
    "crop_question_category_master",
    {
      Crop_QuestionCategory_ID: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      Crop_list_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      Crop_Stages_ID: {
        // foreign key for association
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      Is_Active: {
        type: DataTypes.TINYINT(1),
        defaultValue: 1,
      },
      Add_By_User: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      Update_By_User: {
        type: DataTypes.STRING(100),
      },
    },
    {
      timestamps: true,
    }
  );

  return CropQuestionCategoryMaster;
};
