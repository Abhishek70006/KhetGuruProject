const { Sequelize, DataTypes } = require("sequelize");
const dbConfig = require("../config/dbConfig.js");

// Create Sequelize instance
const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  operatorsAliases: false,

  pool: {
    max: dbConfig.pool.max,
    min: dbConfig.pool.min,
    acquire: dbConfig.pool.acquire,
    idle: dbConfig.pool.idle,
  },
});

// Test DB connection
sequelize
  .authenticate()
  .then(() => {
    console.log("Database connected.");
  })
  .catch((err) => {
    console.error("DB connection error:", err);
  });

// Define DB object
const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Register models
// db.User = require("./hu.js")(sequelize, DataTypes);
db.FunctionalitySettingMaster = require("./FunctionalitySettingMaster.js")(
  sequelize,
  DataTypes
);
db.CropMaster = require("./CropMaster.js")(sequelize, DataTypes);
db.CropQuestionCategoryMaster = require("./CropQuestionCategoryMaster.js")(
  sequelize,
  DataTypes
);
db.CropQuestionAnswerMaster = require("./cropQuestionAnswerMasterModel.js")(
  sequelize,
  DataTypes
);
db.User = require("./userModel")(sequelize, DataTypes);
db.CropProductMaster = require("./CropProductMaster.js")(sequelize, DataTypes);
db.CropCategoryMaster = require("./CropCategoryMaster.js")(
  sequelize,
  DataTypes
);
db.UserMessage = require("./UserMessageModel.js")(sequelize, DataTypes);
db.MasterMessage = require("./MasterMessageModel.js")(sequelize, DataTypes);

db.UserAddressInfo = require("./userAddressInfoModel.js")(sequelize, DataTypes);
db.YearSeasonMaster = require("./yearSeasonMasterModel.js")(
  sequelize,
  DataTypes
);
db.areaUnitMaster = require("./areaUnitMasterModel.js")(sequelize, DataTypes);
db.QualityMaster = require("./qualityMasterModel.js")(sequelize, DataTypes);
db.QuantityUnitMaster = require("./QuantityUnitMaster.js")(
  sequelize,
  DataTypes
);
db.FpoVarietyMaster = require("./FpoVarietyMaster.js")(sequelize, DataTypes);
db.EstimationProduction = require("./estimationProductionModel.js")(
  sequelize,
  DataTypes
);
db.PopMaster = require("./popMaster.js")(sequelize, DataTypes); // <-- Added here ✅
db.AddopMaster = require("./AddopMaster.js")(sequelize, DataTypes); //
db.VarietyRequest = require("./VarietyRequest.js")(sequelize, DataTypes);
db.OtherCropProduction = require("./otherCropProductModel.js")(
  sequelize,
  DataTypes
);

db.farmerLandInformation = require("./farmerLandInformation.js")(
  sequelize,
  DataTypes
);

db.CropMaster.hasMany(db.CropQuestionAnswerMaster, {
  foreignKey: "Crop_list_ID",
  sourceKey: "Crop_list_ID",
});

db.CropQuestionAnswerMaster.belongsTo(db.CropMaster, {
  foreignKey: "Crop_list_ID",
  targetKey: "Crop_list_ID",
  as: "CropMaster",
});

db.CropMaster.hasMany(db.CropQuestionCategoryMaster, {
  foreignKey: "Crop_list_ID",
  sourceKey: "Crop_list_ID",
});

db.CropQuestionCategoryMaster.belongsTo(db.CropMaster, {
  foreignKey: "Crop_list_ID",
  targetKey: "Crop_list_ID",
});

//CropQuestionCategoryMaster=>CropQuestionAnswerMaster
db.CropQuestionCategoryMaster.hasMany(db.CropQuestionAnswerMaster, {
  foreignKey: "Crop_QuestionCategory_ID",
  sourceKey: "Crop_QuestionCategory_ID",
});

db.CropQuestionAnswerMaster.belongsTo(db.CropQuestionCategoryMaster, {
  foreignKey: "Crop_QuestionCategory_ID",
  targetKey: "Crop_QuestionCategory_ID",
  as: "CropQuestionCategory",
});

// One CropMaster can have many CropProductMaster
db.CropProductMaster.hasMany(db.CropMaster, {
  foreignKey: "Crop_ID",
  sourceKey: "Crop_ID",
});

// Each CropProductMaster belongs to one CropMaster
db.CropMaster.belongsTo(db.CropProductMaster, {
  foreignKey: "Crop_ID",
  targetKey: "Crop_ID",
  as: "category",
});

// One CropCategoryMaster can have many CropQuestionCategoryMaster
db.CropCategoryMaster.hasMany(db.CropQuestionCategoryMaster, {
  foreignKey: "Crop_Stages_ID", // matches the field in CropQuestionCategoryMaster
  as: "QuestionCategories", // alias for the relationship
});

// Each CropQuestionCategoryMaster belongs to one CropCategoryMaster
db.CropQuestionCategoryMaster.belongsTo(db.CropCategoryMaster, {
  foreignKey: "Crop_Stages_ID",
  as: "CropCategory", // alias to use when fetching
});

// MasterMessage ↔ UserMessage
db.MasterMessage.hasMany(db.UserMessage, {
  foreignKey: "Message_ID",
  as: "userMessages",
});

db.UserMessage.belongsTo(db.MasterMessage, {
  foreignKey: "Message_ID",
  as: "masterMessage",
});

// User ↔ UserMessage
db.User.hasMany(db.UserMessage, {
  foreignKey: "User_ID",
  as: "userMessages",
});

db.UserMessage.belongsTo(db.User, {
  foreignKey: "User_ID",
  as: "user",
});

// User ↔ UserMessage
db.User.hasMany(db.UserAddressInfo, {
  foreignKey: "User_ID",
  as: "addresses",
});

db.UserAddressInfo.belongsTo(db.User, {
  foreignKey: "User_ID",
  as: "user",
});

// User ↔ EstimationProduction
db.User.hasMany(db.EstimationProduction, {
  foreignKey: "User_ID",
  as: "estimations",
});

db.EstimationProduction.belongsTo(db.User, {
  foreignKey: "User_ID",
  as: "user",
});

// YearSeasonMaster ↔ EstimationProduction
db.YearSeasonMaster.hasMany(db.EstimationProduction, {
  foreignKey: "Year_Season_ID",
  as: "estimations",
});

db.EstimationProduction.belongsTo(db.YearSeasonMaster, {
  foreignKey: "Year_Season_ID",
  as: "yearSeason",
});

// CropMaster ↔ EstimationProduction
db.CropProductMaster.hasMany(db.EstimationProduction, {
  foreignKey: "Crop_ID",
  as: "estimations",
});

db.EstimationProduction.belongsTo(db.CropProductMaster, {
  foreignKey: "Crop_ID",
  as: "crop",
});

// FpoVarietyMaster ↔ EstimationProduction
db.FpoVarietyMaster.hasMany(db.EstimationProduction, {
  foreignKey: "Variety_ID",
  as: "estimations",
});

db.EstimationProduction.belongsTo(db.FpoVarietyMaster, {
  foreignKey: "Variety_ID",
  as: "variety",
});

// QualityMaster ↔ EstimationProduction
db.QualityMaster.hasMany(db.EstimationProduction, {
  foreignKey: "Product_Quality_ID",
  as: "estimations",
});

db.EstimationProduction.belongsTo(db.QualityMaster, {
  foreignKey: "Product_Quality_ID",
  as: "quality",
});

// QuantityUnitMaster ↔ EstimationProduction (Qty_Unit_ID)
db.QuantityUnitMaster.hasMany(db.EstimationProduction, {
  foreignKey: "Qty_Unit_ID",
  as: "estimationsByQtyUnit",
});

db.EstimationProduction.belongsTo(db.QuantityUnitMaster, {
  foreignKey: "Qty_Unit_ID",
  as: "qtyUnit",
});

// QuantityUnitMaster ↔ EstimationProduction (Area_Unit_ID)
db.areaUnitMaster.hasMany(db.EstimationProduction, {
  foreignKey: "Area_Unit_ID",
  as: "estimationsByAreaUnit",
});

db.EstimationProduction.belongsTo(db.areaUnitMaster, {
  foreignKey: "Area_Unit_ID",
  as: "areaUnit",
});

// One CropProductMaster → Many PopMaster records
db.CropMaster.hasMany(db.PopMaster, {
  foreignKey: "Crop_list_ID",
  sourceKey: "Crop_list_ID",
  as: "popDocuments",
});

// Each PopMaster belongs to one CropProductMaster
db.PopMaster.belongsTo(db.CropMaster, {
  foreignKey: "Crop_list_ID",
  targetKey: "Crop_list_ID",
  as: "crop",
});

// User → AddopMaster relation
db.User.hasMany(db.AddopMaster, {
  foreignKey: "User_ID",
  as: "UserQuestions",
});

// AddopMaster → User relation
db.AddopMaster.belongsTo(db.User, {
  foreignKey: "User_ID",
  as: "User",
});

// CropMaster ↔ EstimationProduction
db.CropProductMaster.hasMany(db.OtherCropProduction, {
  foreignKey: "Crop_ID",
  as: "otherSeasonal",
});

db.OtherCropProduction.belongsTo(db.CropProductMaster, {
  foreignKey: "Crop_ID",
  as: "crops",
});

// FpoVarietyMaster ↔ EstimationProduction
db.FpoVarietyMaster.hasMany(db.OtherCropProduction, {
  foreignKey: "Variety_ID",
  as: "otherSeasonal",
});

db.OtherCropProduction.belongsTo(db.FpoVarietyMaster, {
  foreignKey: "Variety_ID",
  as: "variety",
});

// QualityMaster ↔ EstimationProduction
db.QualityMaster.hasMany(db.OtherCropProduction, {
  foreignKey: "Product_Quality_ID",
  as: "otherSeasonal",
});

db.OtherCropProduction.belongsTo(db.QualityMaster, {
  foreignKey: "Product_Quality_ID",
  as: "quality",
});

// QuantityUnitMaster ↔ EstimationProduction (Qty_Unit_ID)
db.QuantityUnitMaster.hasMany(db.OtherCropProduction, {
  foreignKey: "Qty_Unit_ID",
  as: "otherSeasonal",
});

db.OtherCropProduction.belongsTo(db.QuantityUnitMaster, {
  foreignKey: "Qty_Unit_ID",
  as: "qtyUnit",
});

db.User.hasMany(db.OtherCropProduction, {
  foreignKey: "User_ID",
  as: "otherSeasonal",
});

db.OtherCropProduction.belongsTo(db.User, {
  foreignKey: "User_ID",
  as: "users",
});

// AreaUnit ↔ FarmerLandInformation
db.areaUnitMaster.hasMany(db.farmerLandInformation, {
  foreignKey: "Area_Unit_ID",
  as: "lands", // an area unit (like acre) can be linked to many lands
});

db.farmerLandInformation.belongsTo(db.areaUnitMaster, {
  foreignKey: "Area_Unit_ID",
  as: "areaUnit", // each land has one area unit
});

// ✅ User ↔ FarmerLandInformation
db.User.hasMany(db.farmerLandInformation, {
  foreignKey: "User_ID",
  as: "lands", // one user can have many lands
});

db.farmerLandInformation.belongsTo(db.User, {
  foreignKey: "User_ID",
  as: "user", // each land belongs to one user
});
module.exports = db;
