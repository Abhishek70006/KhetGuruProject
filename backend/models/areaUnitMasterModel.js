module.exports = (sequelize, DataTypes) => {
    const areaUnitMaster = sequelize.define(
        "area_unit_master",
        {
            Area_Unit_ID: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            Area_Name: {
                type: DataTypes.STRING(250),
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
            timestamps: true,
        }
    );

    return areaUnitMaster;
};
