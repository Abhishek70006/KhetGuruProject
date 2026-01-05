module.exports = (sequelize, DataTypes) => {
  const PopMaster = sequelize.define(
    "pop_master",
    {
      Pop_ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      Crop_list_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "crop_masters",
          key: "Crop_List_ID",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      Crop_Name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      Pop_Title: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      // ✅ VIDEO LINKS
      VideoLink1: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      VideoLink2: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      // ✅ IMAGE LINKS
      ImageLink1: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      ImageLink2: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      // ✅ DOCUMENT LINKS
      DocumentLink1: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      DocumentLink2: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      DocumentLink3: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      Is_Active: {
        type: DataTypes.TINYINT,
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

  return PopMaster;
};