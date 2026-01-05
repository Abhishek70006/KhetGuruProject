module.exports = (sequelize, DataTypes) => {
  const FunctionalitySettingMaster = sequelize.define(
    "FunctionalitySettingMaster",
    {
      functionalityId: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        field: 'functionality_id'
      },
      functionalityName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'functionality_name',
        comment: "Name of the functionality/feature"
      },
      functionalityDescription: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'functionality_description',
        comment: "Description of what this functionality does"
      },
      isActive: {
        type: DataTypes.TINYINT(1),
        defaultValue: 1,
        field: 'is_active',
        comment: "1 = active, 0 = inactive"
      },
      addByUser: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'add_by_user',
        comment: "User who created this record"
      },
      updateByUser: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'update_by_user',
        comment: "User who last updated this record"
      }
    },
    {
      timestamps: true, // createdAt, updatedAt auto-added
      underscored: true,
      tableName: "functionality_setting_master"
    }
  );

  return FunctionalitySettingMaster;
};