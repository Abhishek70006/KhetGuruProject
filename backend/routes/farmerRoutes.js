const express = require("express");
const router = express.Router();
const cropController = require("../controllers/farmercontroller");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });
const uploadImage = require("../middleware/upload.js");
const uploadCropCategory = require("../middleware/cropCategoryUpload");
const { Op } = require("sequelize");

//=====================cropCategory===============
//get with pagnition
router.post(
  "/getAllActiveCropProductMaster",
  cropController.getAllActiveCropProductMaster
);

// Route to get all crops (with pagination + search)
router.post("/getAllCropMaster", cropController.getAllCropMaster);

//Route to insert a new crop (with image)
router.post("/insertCropMaster", cropController.insertCropMaster);

// Route to update crop (with new image)
router.post("/updateCropMaster", cropController.updateCropMaster);

// Route to toggle Is_Active status
router.post(
  "/ActiveInactiveCropMaster",
  cropController.ActiveInactiveCropMaster
);

// ------------------- Category Routes (add these) -------------------
router.post(
  "/insertCropQuestionCategory",
  cropController.insertCropQuestionCategory
);
router.post(
  "/getAllCropQuestionCategories",
  cropController.getAllCropQuestionCategories
);

router.post(
  "/updateCropQuestionCategory",
  cropController.updateCropQuestionCategory
);
router.post(
  "/activeInactiveCropQuestionCategory",
  cropController.ActiveInactiveCropQuestionCategory
);

//=================CropQuestionAnswerMaster=======================

router.post("/getAllActiveCropMaster", cropController.getAllActiveCropMaster);

router.post(
  "/getAllActiveCropQuestionCategoryMaster",
  cropController.getAllActiveCropQuestionCategoryMaster
);

//insert Routes for CropQuestionAnswerMaster
router.post(
  "/insertQuestionAnswerMaster",
  cropController.insertQuestionAnswerMaster
);

//update Routes for CropQuestionAnswerMaster
router.post(
  "/updateQuestionAnswerMaster",
  cropController.updateQuestionAnswerMaster
);

//toggle Routes for CropQuestionAnswerMaster
router.post(
  "/activeInactiveQuestionAnswerMaster",
  cropController.activeInactiveQuestionAnswerMaster
);

//Search + Pagination Routes for CropQuestionAnswerMaster
router.post(
  "/getQuestionAnswersMaster",
  cropController.getQuestionAnswersMaster
);

//==================UserTables===========

//insert Users Routes
router.post("/insertUser", cropController.insertUser);

//update Users Routes
router.post("/updateUser", cropController.updateUser);

//toggle Users Routes
router.post("/activeInactiveUser", cropController.activeInactiveUser);

//get Users Routes
router.post("/getUsers", cropController.getUsers);

router.post("/getAdminUsers", cropController.getAdminUsers);

router.post(
  "/bulkUploadUsers",
  upload.single("Excel_Upload_Reference"),
  cropController.insertBulkUsers
);

router.post("/adminLogin", cropController.adminLogin);

router.post("/getActiveUsers", cropController.getActiveUsers);

//========================================

router.post(
  "/getAllCropCategoriesInQuestions",
  cropController.getAllCropCategoriesInQuestions
);

// ✅ Insert Route for CropCategoryMaster
router.post(
  "/insertCropCategoryMaster",

  cropController.insertCropCategoryMaster
);

router.post(
  "/updateCropCategoryMaster",

  cropController.updateCropCategoryMaster
);

// ✅ Toggle Active/Inactive Route for CropCategoryMaster
router.post(
  "/activeInactiveCropCategoryMaster",
  cropController.ActiveInactiveCropCategoryStatus
);

// ✅ Search + Pagination Route for CropCategoryMaster
router.post(
  "/getCropCategoryMasters",
  cropController.getAllCropCategoryMasters
);

//========================message=====================
//insert message
router.post("/insertMasterMessage", cropController.insertMasterMessage);

//==========updateMasterMessage============
router.post("/updateMasterMessage", cropController.updateMasterMessage);

//====================getallmessages in list=======================
router.post("/getMasterMessages", cropController.getMasterMessages);

router.post(
  "/activeInactiveMasterMessage",
  cropController.activeInactiveMasterMessage
);

router.post(
  "/getAllActiveMasterMessage",
  cropController.getAllActiveMasterMessage
);
router.post("/getAllActiveUsers", cropController.getAllActiveUsers);

router.post("/sendMessageToUsers", cropController.sendMessageToUser);

//=================================USERPART=================================
router.post("/userLogin", cropController.userLogin);

//get msg user
router.post("/getUserMessages", cropController.getUserMessages);

//Read Status user
router.post("/messageReadStaus", cropController.messageReadStaus);

//unread msg count
router.post("/messageUnreadCount", cropController.messageUnreadCount);

// ✅ Insert Route for UserAddressInfo
router.post("/insertUserAddress", cropController.insertUserAddress);

// ✅ Update Route for UserAddressInfo
router.post("/updateUserAddress", cropController.updateUserAddress);

// ✅ Search + Pagination Route for UserAddressInfo
router.post("/getUserAddresses", cropController.getAllUserAddresses);

router.post("/getUserAddressByUserID", cropController.getUserAddressByUserID);

// Route to fetch all master data for dropdowns
router.post("/dropdown-data", cropController.getDropdownData);

// Create new estimation record
router.post("/insertestimation", cropController.insertEstimation);

router.post(
  "/getYearSeasonDescriptions",
  cropController.getYearSeasonDescriptions
);

//==========================Addop Master=================================
router.post("/insertAddopMaster", cropController.insertAddopMaster);

router.post("/getAllAddopQuestions", cropController.getAllAddopQuestions);

router.post(
  "/deleteAddopMasterQuestonById",
  cropController.deleteAddopMasterQuestonById
);

router.post(
  "/changeStatusOfIsNotResolvedInAddopMaster",
  cropController.changeStatusOfIsNotResolvedInAddopMaster
);

router.post(
  "/toggleAddopQuestionIsActivestatusInAddopMaster",
  cropController.toggleAddopQuestionIsActivestatusInAddopMaster
);

router.post(
  "/getAddopQuestionForAnswer",
  cropController.getAddopQuestionForAnswer
);

//====================pop Master=====================
// 1.Insert new POP document (supports up to 2 images + 2 videos)
router.post(
  "/insertPopDocument",
  upload.fields([
    { name: "images", maxCount: 2 }, // Accept max 2 images
    { name: "videos", maxCount: 2 }, // Accept max 2 videos
  ]),
  cropController.insertPopDocument
);

// 2. Get all POP documents (search + pagination + filter)
router.post("/getAllPopDocuments", cropController.getPopDocuments);

// 4. Update POP document
router.post(
  "/updatePopDocument",
  upload.fields([
    { name: "images", maxCount: 2 },
    { name: "videos", maxCount: 2 },
  ]),
  cropController.updatePopDocument
);

//  5. Toggle POP document status (Active / Inactive)
router.post(
  "/activeInactivePopDocumentStatus",
  cropController.ActiveInactivePopDocumentStatus
);

//Addop for user part
router.post(
  "/getAllAddopQuestionsAndAnswers",
  cropController.getAllAddopQuestionsAndAnswers
);

router.post("/updateEstimation", cropController.updateEstimation);

// ✅ Toggle Active/Inactive Route for EstimationProduction
router.post(
  "/activeInactiveEstimation",
  cropController.activeInactiveEstimation
);

// ✅ Search + Pagination Route for EstimationProduction
router.post("/getEstimationdata", cropController.getAllEstimation);

router.post("/insertVarietyRequest", cropController.createVarietyRequest);

router.post("/insertSeasonalCrop", cropController.insertSeasonalCrop);

router.post(
  "/getCropProductionRecords",
  cropController.getCropProductionRecords
);

router.post(
  "/activeInactiveSeasonalCrop",
  cropController.activeInactiveSeasonalCrop
);

router.post("/updateSeasonalCrop", cropController.updateSeasonalCrop);

// Upload endpoint
//router.post("/upload-crop-image", upload.single("Crop_Image"), cropController.uploadCropImage);
router.post(
  "/upload",
  (req, res, next) => {
    console.log("🔥 Upload API hit");
    next();
  },
  uploadImage.single("Crop_Image"),
  cropController.uploadImageOnly
);

router.post(
  "/uploadCropCategoryImage",
  uploadCropCategory.single("Crop_Category_Image"),
  cropController.uploadCropCategoryImage
);

router.post(
  "/FunctionalitySettingMaster-DidYouMean",
  cropController.didYouMean
);

router.post("/getUniversalSearch", cropController.getUniversalSearch);

router.post(
  "/FunctionalitySettingMaster-pinLoginFlag",
  cropController.pinLoginFlag
);

router.post("/get-farmers-crops", cropController.getAllFarmerCrops);
router.post(
  "/users-with-addresses",
  cropController.getAllUserAddressesWithUser
);

router.post(
  "/Seasonal-Crop-All",
  cropController.getCropAllFarmerProductionRecords
);

router.post(
  "/getFarmerLandDropdownData",
  cropController.getFarmerLandDropdownData
);

router.post(
  "/insertFarmerLandInformation",
  cropController.insertFarmerLandInformation
);

router.post(
  "/updateFarmerLandInformation",
  cropController.updateFarmerLandInformation
);

router.post(
  "/getAllFarmerLandInformation",
  cropController.getAllFarmerLandInformation
);

router.post(
  "/ActiveInactiveFarmerLandInformation",
  cropController.ActiveInactiveFarmerLandInformation
);

router.post(
  "/getAllFarmersAndUsersLandDetails",
  cropController.getAllFarmersAndUsersLandDetails
);

module.exports = router;
