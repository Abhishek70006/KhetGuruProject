//const { Op } = require("sequelize");
const { sequelize } = require("../models/model");
//const { Op } = require("sequelize");
const { Op, fn, col, where, cast, Sequelize } = require("sequelize"); // ✅ CommonJS style

const db = require("../models/model"); // or "../models"
const CropMaster = db.CropMaster;
const CropQuestionCategoryMaster = db.CropQuestionCategoryMaster;
const UserMessage = db.UserMessage;
const MasterMessage = db.MasterMessage;

const CropQuestionAnswerMaster = db.CropQuestionAnswerMaster;
const UserModel = db.User;
const XLSX = require("xlsx");
const CropProductMaster = db.CropProductMaster;
const CropCategoryMaster = db.CropCategoryMaster;

const UserAddressInfo = db.UserAddressInfo;
const YearSeasonMaster = db.YearSeasonMaster;
const areaUnitMaster = db.areaUnitMaster;

const QualityMaster = db.QualityMaster;
const QuantityUnitMaster = db.QuantityUnitMaster;
const FpoVarietyMaster = db.FpoVarietyMaster;
const EstimationProduction = db.EstimationProduction;
const AddopQuestionMaster = db.AddopMaster;
const PopMaster = db.PopMaster;
const VarietyRequest = db.VarietyRequest;
const OtherCropProductionModel = db.OtherCropProduction;
const farmerLandInformation = db.farmerLandInformation;

const FunctionalitySettingMaster = db.FunctionalitySettingMaster;
const { getHindiSuggestion } = require("../services/hindiSuggestionService");

//admin login
exports.adminLogin = async (req, res) => {
  try {
    const { Mobile_Number, User_Pin } = req.body;

    // Input validation
    if (!Mobile_Number || !User_Pin) {
      return res.status(400).json({
        success: false,
        message: "Mobile Number and Password are required.",
      });
    }

    // DB check
    const user = await UserModel.findOne({
      where: { Mobile_Number, User_Pin },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Mobile Number or Password.",
      });
    }

    if (user.Is_Active !== 1) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact support.",
      });
    }

    if (user.Role_ID !== 3) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not authorized to login here.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        User_Name: user.User_Name,
        Role_ID: user.Role_ID,
        User_ID: user.User_ID,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error. Please try again later.",
    });
  }
};

//===============================================================
exports.getAllActiveCropProductMaster = async (req, res) => {
  try {
    const data = await CropProductMaster.findAll({
      where: {
        Is_Active: 1,
      },
      attributes: ["Crop_ID", "Crop_Name"],
      order: [["Crop_ID", "ASC"]],
    });

    res.status(200).json({
      success: true,
      message: "Fetched all crop name categories with products successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching crop categories:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching crop name",
      error,
    });
  }
};

exports.insertCropMaster = async (req, res) => {
  try {
    const data = req.body;

    const newCropMaster = await CropMaster.create(data);

    res.status(200).json({
      success: true,
      message: "CropMaster created successfully",
      data: newCropMaster,
    });
  } catch (error) {
    console.error("❌ Error inserting CropMaster:", error);
    res.status(500).json({
      success: false,
      message: "Failed to insert CropMaster",
      error: error.message,
    });
  }
};

// ✅ Get all CropMaster with pagination and search
exports.getAllCropMaster = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";

    const offset = (page - 1) * limit;

    const whereClause = search
      ? {
          Crop_Name: {
            [Op.like]: `%${search}%`,
          },
        }
      : {};

    const { rows, count } = await CropMaster.findAndCountAll({
      where: whereClause,

      include: [
        {
          model: CropProductMaster,
          as: "category",
          attributes: ["Crop_ID", "Crop_Name"],
          required: false,
        },
      ],
      limit,
      offset,
      order: [["Crop_list_ID", "DESC"]],
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages,
    });
  } catch (error) {
    console.error("❌ Error fetching CropMaster:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ✅ Toggle Is_Active status
exports.ActiveInactiveCropMaster = async (req, res) => {
  try {
    const { Crop_list_ID, Is_Active, Update_By_User } = req.body;

    const result = await CropMaster.update(
      {
        Is_Active,
        Update_By_User: Update_By_User || "system",
      },
      {
        where: { Crop_list_ID },
      }
    );

    if (result[0] === 1) {
      res.status(200).json({
        success: true,
        message: "CropMaster status updated successfully",
        data: req.body,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "CropMaster not found or already updated",
      });
    }
  } catch (error) {
    console.error("❌ Error updating CropMaster status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.updateCropMaster = async (req, res) => {
  try {
    const { Crop_list_ID, ...updateData } = req.body;

    if (!Crop_list_ID) {
      return res.status(400).json({
        success: false,
        message: "Crop_list_ID is required to update the record.",
      });
    }

    const crop = await CropMaster.findByPk(Crop_list_ID);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: "CropMaster not found.",
      });
    }

    await crop.update(updateData);

    res.status(200).json({
      success: true,
      message: "CropMaster updated successfully.",
      data: crop,
    });
  } catch (error) {
    console.error("❌ Error updating CropMaster:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update CropMaster.",
      error: error.message,
    });
  }
};

// ✅ Insert new category (single or bulk)
exports.insertCropQuestionCategory = async (req, res) => {
  try {
    const data = req.body;

    // If request is an array => bulk insert
    if (Array.isArray(data)) {
      const cropListID = data[0]?.Crop_list_ID;

      // 🔹 Collect all stage IDs from input
      const stageIDs = data.map((d) => d.Crop_Stages_ID);

      // 🔹 Find already existing records to avoid duplicates
      const existingRecords = await CropQuestionCategoryMaster.findAll({
        where: {
          Crop_list_ID: cropListID,
          Crop_Stages_ID: stageIDs,
        },
      });

      const existingStageIDs = existingRecords.map((rec) => rec.Crop_Stages_ID);

      // 🔹 Filter out duplicates
      const newData = data.filter(
        (d) => !existingStageIDs.includes(d.Crop_Stages_ID)
      );

      if (newData.length === 0) {
        return res.status(400).json({
          success: false,
          message: "All selected categories are already assigned to this crop.",
        });
      }

      // 🔹 Bulk insert
      const newCategories = await CropQuestionCategoryMaster.bulkCreate(
        newData
      );

      return res.status(200).json({
        success: true,
        message: "Categories created successfully",
        inserted: newCategories.length,
        skipped: existingStageIDs.length,
        data: newCategories,
      });
    }

    // --------------------------
    // ✅ Single Insert (old logic)
    // --------------------------
    const existing = await CropQuestionCategoryMaster.findOne({
      where: {
        Crop_list_ID: data.Crop_list_ID,
        Crop_Stages_ID: data.Crop_Stages_ID,
      },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "This category is already assigned to this crop.",
      });
    }

    const newCategory = await CropQuestionCategoryMaster.create(data);

    res.status(200).json({
      success: true,
      message: "Category created successfully",
      data: newCategory,
    });
  } catch (error) {
    console.error("❌ Error inserting Category:", error);
    res.status(500).json({
      success: false,
      message: "Failed to insert category",
      error: error.message,
    });
  }
};

exports.getAllCropQuestionCategories = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const offset = (page - 1) * limit;

    const search = req.body.search?.trim() || "";
    const cropId = req.body.Crop_list_ID;
    const categoryId = req.body.Crop_Category_ID;

    const whereClause = {
      ...(cropId && { Crop_list_ID: cropId }),
      ...(categoryId && { Crop_Stages_ID: categoryId }),
      ...(search
        ? {
            [Op.or]: [
              { "$crop_master.Crop_Name$": { [Op.like]: `%${search}%` } },
              {
                "$CropCategory.Crop_Category_Name$": {
                  [Op.like]: `%${search}%`,
                },
              },
            ],
          }
        : {}),
    };

    const { rows, count } = await CropQuestionCategoryMaster.findAndCountAll({
      where: whereClause,
      include: [
        { model: CropMaster, attributes: ["Crop_list_ID", "Crop_Name"] },
        {
          model: CropCategoryMaster,
          as: "CropCategory",
          attributes: [
            "Crop_Stages_ID",
            "Crop_Category_Name",
            "Crop_Category_Image",
            "Sort_Order",
            "Crop_Category_Description",
          ],
        },
      ],
      limit,
      offset,
      order: [
        [
          { model: CropCategoryMaster, as: "CropCategory" },
          "Sort_Order",
          "ASC",
        ],
      ],
      distinct: true,
    });

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ✅ Toggle Is_Active
exports.ActiveInactiveCropQuestionCategory = async (req, res) => {
  try {
    const { Crop_QuestionCategory_ID, Is_Active, Update_By_User } = req.body;

    const result = await CropQuestionCategoryMaster.update(
      {
        Is_Active,
        Update_By_User: Update_By_User || "system",
      },
      {
        where: { Crop_QuestionCategory_ID },
      }
    );

    if (result[0] === 1) {
      res.status(200).json({
        success: true,
        message: "Category status updated successfully",
        data: req.body,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Category not found or already updated",
      });
    }
  } catch (error) {
    console.error("❌ Error updating category status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update category by ID with duplicate check
exports.updateCropQuestionCategory = async (req, res) => {
  try {
    const {
      Crop_QuestionCategory_ID,
      Crop_list_ID,
      Crop_Stages_ID,
      ...updateData
    } = req.body;

    if (!Crop_QuestionCategory_ID) {
      return res.status(400).json({
        success: false,
        message: "Crop_QuestionCategory_ID is required to update the record.",
      });
    }

    const category = await CropQuestionCategoryMaster.findByPk(
      Crop_QuestionCategory_ID
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // ✅ Duplicate check (removed isActive because column not in table)
    const duplicate = await CropQuestionCategoryMaster.findOne({
      where: {
        Crop_list_ID,
        Crop_Stages_ID,
        Crop_QuestionCategory_ID: { [Op.ne]: Crop_QuestionCategory_ID },
      },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This category already exists.",
      });
    }

    // ✅ Proceed with update
    await category.update({ Crop_list_ID, Crop_Stages_ID, ...updateData });

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (error) {
    console.error("❌ Error updating category:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update category.",
      error: error.message,
    });
  }
};

//==========================cropQuestionAnswer==================================
exports.getAllActiveCropMaster = async (req, res) => {
  try {
    const data = await CropMaster.findAll({
      where: { Is_Active: 1 },
      attributes: ["Crop_list_ID", "Crop_Name", "Crop_Image"],
      order: [["Crop_list_ID", "ASC"]],
    });

    // prepend server URL for images
    const responseData = data.map((crop) => {
      return {
        ...crop.toJSON(),
        Crop_Image: crop.Crop_Image
          ? `${req.protocol}://${req.get("host")}/uploads/${crop.Crop_Image}`
          : null,
      };
    });

    res.status(200).json({
      success: true,
      message: "Fetched all crops successfully",
      data: responseData,
    });
  } catch (error) {
    console.error("Error fetching crops:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching crops",
      error,
    });
  }
};

exports.getAllActiveCropQuestionCategoryMaster = async (req, res) => {
  try {
    const { Crop_list_ID } = req.body; // GET request ka data query me aata hai

    if (!Crop_list_ID) {
      return res.status(400).json({
        success: false,
        message: "Crop_list_ID is required",
      });
    }

    const data = await CropQuestionCategoryMaster.findAll({
      where: {
        Is_Active: 1,
        Crop_list_ID: Crop_list_ID, // Crop wise filter
      },

      include: [
        {
          model: CropCategoryMaster,
          as: "CropCategory", // alias jo model association me define hai
          attributes: ["Crop_Stages_ID", "Crop_Category_Name", "Sort_Order"],
        },
      ],
      // order: [["Crop_QuestionCategory_ID", "ASC"]],
      order: [
        [
          { model: CropCategoryMaster, as: "CropCategory" },
          "Sort_Order",
          "ASC",
        ],
      ],
    });

    res.status(200).json({
      success: true,
      message: "Fetched all crop categories successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching crop categories:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching categories",
      error,
    });
  }
};

//Insert new question-answer
exports.insertQuestionAnswerMaster = async (req, res) => {
  try {
    const {
      Crop_list_ID,
      Crop_QuestionCategory_ID,
      Question_Text,
      Answer_Text,
      ImageUrl,
      VideoUrl,
      Is_Active,
      Add_By_User,
      Update_By_User,
      Is_Addop, // frontend se aayega
    } = req.body;

    if (
      !Crop_list_ID ||
      !Crop_QuestionCategory_ID ||
      !Question_Text ||
      !Answer_Text
    ) {
      return res.status(400).json({
        status: 400,
        message:
          "Crop_list_ID, Category_ID, Question_Text and Answer_Text are required",
      });
    }
    const cleanQuestion = Question_Text.replace(/<[^>]*>/g, "").trim();
    const cleanAnswer = Answer_Text.replace(/<[^>]*>/g, "").trim();

    const newQA = await CropQuestionAnswerMaster.create({
      Crop_list_ID,
      Crop_QuestionCategory_ID,
      Question_Text: cleanQuestion,
      Answer_Text: cleanAnswer,
      ImageUrl,
      VideoUrl,
      Is_Active: Is_Active ?? 1,
      Is_Addop: Is_Addop === 1 ? 1 : 0,
      Add_By_User,
      Update_By_User,
    });

    if (parseInt(Is_Addop) === 1) {
      await AddopQuestionMaster.update(
        { Is_Not_Resolved: 1 },
        { where: { Addop_Question_By_Farmer: cleanQuestion } }
      );
    }

    res.status(200).json({
      status: 200,
      message: "Inserted successfully",
      data: newQA,
    });
  } catch (error) {
    console.error("Insert QA Error:", error);
    res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};

//Update question-answer
exports.updateQuestionAnswerMaster = async (req, res) => {
  try {
    const {
      Crop_QuestionAnswer_ID,
      Crop_list_ID,
      Crop_QuestionCategory_ID,
      Question_Text,
      Answer_Text,
      ImageUrl,
      VideoUrl,
      Is_Active,
      Add_By_User,
      Update_By_User,
    } = req.body;

    if (!Crop_QuestionAnswer_ID) {
      return res
        .status(400)
        .json({ message: "CropQuestionAnswer_ID is required" });
    }

    const qa = await CropQuestionAnswerMaster.findByPk(Crop_QuestionAnswer_ID);

    if (!qa) {
      return res.status(404).json({ message: "Question/Answer not found" });
    }

    await qa.update({
      Crop_list_ID,
      Crop_QuestionCategory_ID,
      Question_Text,
      Answer_Text,
      ImageUrl,
      VideoUrl,
      Is_Active,
      Add_By_User,
      Update_By_User,
    });

    res.status(200).json({
      status: 200,
      message: "Question/Answer updated successfully",
      data: qa,
    });
  } catch (error) {
    console.error("Update QA Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

//Toggle Active/Inactive
exports.activeInactiveQuestionAnswerMaster = async (req, res) => {
  try {
    const { Crop_QuestionAnswer_ID, Is_Active, Update_By_User } = req.body;

    //  Validate input
    if (!Crop_QuestionAnswer_ID || typeof Is_Active === "undefined") {
      return res.status(400).json({
        status: 400,
        message: "CropQuestionAnswer_ID and Is_Active are required",
        data: null,
      });
    }

    // Check if record exists
    const record = await CropQuestionAnswerMaster.findByPk(
      Crop_QuestionAnswer_ID
    );

    if (!record) {
      console.log("Record not found for ID:", Crop_QuestionAnswer_ID);
      return res.status(404).json({
        status: 404,
        message: "Question/Answer not found",
        data: null,
      });
    }

    //  Prepare update
    const updateData = {
      Is_Active: Is_Active,
      Update_By_User: Update_By_User || "System",
    };

    //Perform update
    const [rowsAffected] = await CropQuestionAnswerMaster.update(updateData, {
      where: { Crop_QuestionAnswer_ID },
    });

    //Respond
    if (rowsAffected === 1) {
      return res.status(200).json({
        status: 200,
        message: "Question/Answer status updated successfully",
        data: {
          Crop_QuestionAnswer_ID,
          Is_Active,
        },
      });
    } else {
      return res.status(200).json({
        status: 200,
        message: "No changes made — status was already the same.",
        data: {
          Crop_QuestionAnswer_ID,
          Is_Active,
        },
      });
    }
  } catch (error) {
    console.error("🔥 Error in activeInactiveQuestionAnswer:", error);
    return res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// };
//==================UserTable============

// insertUser

// const { Op } = require("sequelize");

exports.getQuestionAnswersMaster = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";
    const { Crop_list_ID, Crop_QuestionCategory_ID } = req.body;

    const offset = (page - 1) * limit;

    // Auto-expire Addop > 5 days
    const fiveDaysAgo = new Date();
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
    await CropQuestionAnswerMaster.update(
      { is_Addop: 0 },
      { where: { is_Addop: 1, createdAt: { [Op.lt]: fiveDaysAgo } } }
    );

    // Where conditions
    const whereClause = {};
    if (Crop_list_ID) whereClause.Crop_list_ID = Crop_list_ID;
    if (Crop_QuestionCategory_ID)
      whereClause.Crop_QuestionCategory_ID = Crop_QuestionCategory_ID;

    const searchCondition = search
      ? {
          [Op.or]: [
            { Question_Text: { [Op.like]: `%${search}%` } },
            { Answer_Text: { [Op.like]: `%${search}%` } },
            { "$CropMaster.Crop_Name$": { [Op.like]: `%${search}%` } },
            {
              "$CropQuestionCategory.CropCategory.Crop_Category_Name$": {
                [Op.like]: `%${search}%`,
              },
            },
          ],
        }
      : {};

    const addopCondition = {
      [Op.or]: [
        { is_Addop: 0 },
        {
          [Op.and]: [{ is_Addop: 1 }, { createdAt: { [Op.gte]: fiveDaysAgo } }],
        },
      ],
    };

    const { rows, count } = await CropQuestionAnswerMaster.findAndCountAll({
      where: { [Op.and]: [whereClause, searchCondition, addopCondition] },
      include: [
        {
          model: CropMaster,
          as: "CropMaster",
          attributes: ["Crop_list_ID", "Crop_Name"],
        },
        {
          model: CropQuestionCategoryMaster,
          as: "CropQuestionCategory",
          attributes: ["Crop_QuestionCategory_ID", "Crop_Stages_ID"],
          include: [
            {
              model: CropCategoryMaster,
              as: "CropCategory",
              attributes: ["Crop_Category_Name", "Sort_Order"], // ✅ include Sort_Order
            },
          ],
        },
      ],
      limit,
      offset,
      order: [
        [
          { model: CropQuestionCategoryMaster, as: "CropQuestionCategory" },
          { model: CropCategoryMaster, as: "CropCategory" },
          "Sort_Order",
          "ASC",
        ],
        ["Crop_QuestionAnswer_ID", "DESC"],
      ],
    });

    res.status(200).json({
      status: 200,
      message: "Fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get QA List Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.insertUser = async (req, res) => {
  try {
    const {
      User_Name,
      Mobile_Number,
      Father_Name,
      Village_Town_City,
      Pin_Code,
      Email_ID,
      User_Pin,
      Role_ID,
      WhatsApp_Number,
      Max_Image_Allowed,
      Excel_Upload_Reference,
      Is_Active,
      Add_By_User,
      Update_By_User,
    } = req.body;

    if (!User_Name || !Mobile_Number || !Add_By_User) {
      return res.status(400).json({
        status: 400,
        message: "User_Name, Mobile_Number, and Add_By_User are required",
      });
    }

    const existingUser = await UserModel.findOne({ where: { Mobile_Number } });
    if (existingUser) {
      return res.status(400).json({
        status: 400,
        message: "Mobile number already exists",
      });
    }

    const newUser = await UserModel.create({
      User_Name,
      Mobile_Number,
      Father_Name,
      Village_Town_City,
      Pin_Code,
      Email_ID,
      User_Pin,
      Role_ID,
      WhatsApp_Number,
      Max_Image_Allowed,
      Excel_Upload_Reference,
      Is_Active: Is_Active ?? 1,
      Add_By_User,
      Update_By_User,
    });

    res.status(200).json({
      status: 200,
      message: "User inserted successfully",
      data: newUser,
    });
  } catch (error) {
    console.error("Insert User Error:", error);
    res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//Toggle Active/Inactive
exports.activeInactiveUser = async (req, res) => {
  try {
    const { User_ID, Is_Active, Update_By_User } = req.body;

    //  Validate input
    if (!User_ID || typeof Is_Active === "undefined") {
      return res.status(400).json({
        status: 400,
        message: "User_ID and Is_Active are required",
        data: null,
      });
    }

    // Check if user exists
    const record = await UserModel.findByPk(User_ID);

    if (!record) {
      console.log("User not found for ID:", User_ID);
      return res.status(404).json({
        status: 404,
        message: "User not found",
        data: null,
      });
    }

    // Prepare update
    const updateData = {
      Is_Active: Is_Active,
      Update_By_User: Update_By_User || "System",
    };

    // Perform update
    const [rowsAffected] = await UserModel.update(updateData, {
      where: { User_ID },
    });

    // Respond
    if (rowsAffected === 1) {
      return res.status(200).json({
        status: 200,
        message: "User status updated successfully",
        data: {
          User_ID,
          Is_Active,
        },
      });
    } else {
      return res.status(200).json({
        status: 200,
        message: "No changes made — status was already the same.",
        data: {
          User_ID,
          Is_Active,
        },
      });
    }
  } catch (error) {
    console.error("Error in activeInactiveUser:", error);
    return res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//update users

exports.updateUser = async (req, res) => {
  try {
    const {
      User_ID,
      User_Name,
      Mobile_Number,
      Father_Name,
      Village_Town_City,
      Pin_Code,
      Email_ID,
      User_Pin,
      Role_ID,
      WhatsApp_Number,
      Max_Image_Allowed,
      Excel_Upload_Reference,
      Is_Active,
      Add_By_User,
      Update_By_User,
    } = req.body;

    if (!User_ID) {
      return res.status(400).json({ message: "User_ID is required" });
    }

    const user = await UserModel.findByPk(User_ID);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔎 Duplicate Mobile check
    if (Mobile_Number) {
      const existingUser = await UserModel.findOne({
        where: {
          Mobile_Number,
          User_ID: { [Op.ne]: User_ID },
        },
      });

      if (existingUser) {
        return res.status(400).json({
          status: 400,
          message: "Mobile number already exists",
        });
      }
    }

    await user.update({
      User_Name,
      Mobile_Number,
      Father_Name,
      Village_Town_City,
      Pin_Code,
      Email_ID,
      User_Pin,
      Role_ID,
      WhatsApp_Number,
      Max_Image_Allowed,
      Excel_Upload_Reference,
      Is_Active,
      Add_By_User,
      Update_By_User,
    });

    return res.status(200).json({
      status: 200,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Update User Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
// GET Users with search & pagination (excluding Role_ID = 3)
exports.getUsers = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";
    const userId = req.body.User_ID || null; // 👈 yeh add karo
    const offset = (page - 1) * limit;

    // Base condition: exclude Role_ID = 3
    const whereClause = {
      Role_ID: { [Op.ne]: 3 },
    };

    // If User_ID provided → ignore pagination & search (direct fetch)
    if (userId) {
      whereClause.User_ID = userId;
    }

    // If search provided (only when User_ID not given)
    if (search && !userId) {
      whereClause[Op.or] = [
        { User_Name: { [Op.like]: `%${search}%` } },
        { Mobile_Number: { [Op.like]: `%${search}%` } },
        { Email_ID: { [Op.like]: `%${search}%` } },
      ];
    }

    const { rows, count } = await UserModel.findAndCountAll({
      where: whereClause,
      limit: userId ? undefined : limit, // 👈 agar User_ID hai, to limit/offset hata do
      offset: userId ? undefined : offset,
      order: [["User_ID", "DESC"]],
    });

    return res.status(200).json({
      status: 200,
      message: "Users fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get Users Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.getAdminUsers = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";
    const userId = req.body.User_ID || null; // Optional direct fetch
    const offset = (page - 1) * limit;

    // Base condition: fetch only Role_ID = 1 or 3
    const whereClause = {
      Role_ID: { [Op.in]: [1, 3] },
    };

    // If User_ID provided → ignore pagination & search (direct fetch)
    if (userId) {
      whereClause.User_ID = userId;
    }

    // If search provided (only when User_ID not given)
    if (search && !userId) {
      whereClause[Op.or] = [
        { User_Name: { [Op.like]: `%${search}%` } },
        { Mobile_Number: { [Op.like]: `%${search}%` } },
        { Email_ID: { [Op.like]: `%${search}%` } },
      ];
    }

    const { rows, count } = await UserModel.findAndCountAll({
      where: whereClause,
      limit: userId ? undefined : limit, // No limit if fetching by User_ID
      offset: userId ? undefined : offset,
      order: [["User_ID", "DESC"]],
    });

    return res.status(200).json({
      status: 200,
      message: "Users fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get Users Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// GET All Active & Inactive Users
exports.getActiveUsers = async (req, res) => {
  try {
    const users = await UserModel.findAll({
      where: {
        Role_ID: 1,
        Is_Active: { [Op.or]: [0, 1] }, // dono status ka data le aayega
      },
      order: [["User_ID", "DESC"]],
    });

    return res.status(200).json({
      status: 200,
      message: "Active and inactive users fetched successfully",
      data: users,
      total: users.length,
    });
  } catch (error) {
    console.error("Get Users Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.insertBulkUsers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send({
        status: 400,
        message: "No file uploaded",
        data: "",
      });
    }

    const Max_Limit = 100;
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (sheetData.length === 0) {
      return res.status(400).send({
        status: 400,
        message: "Excel file is empty",
        data: "",
      });
    }

    if (sheetData.length > Max_Limit) {
      return res.status(400).send({
        status: 400,
        message: "Only 100 records can be processed at a time",
        data: "",
      });
    }

    // सिर्फ वो users जिनके पास name & mobile है
    const validUsers = sheetData.filter(
      (row) => row.User_Name && row.Mobile_Number
    );

    if (validUsers.length === 0) {
      return res.status(400).send({
        status: 400,
        message: "No valid users found in Excel",
        data: "",
      });
    }

    // invalid PIN वाले users निकाल लो
    const invalidPins = validUsers
      .filter((row) => row.User_Pin && String(row.User_Pin).trim().length !== 4)
      .map((row) => ({
        User_Name: row.User_Name,
        Mobile_Number: row.Mobile_Number,
        Provided_Pin: row.User_Pin,
      }));

    // अब सिर्फ 4 digit pin वाले users process करो
    const filteredUsers = validUsers.filter(
      (row) => !row.User_Pin || String(row.User_Pin).trim().length === 4
    );

    const mobileNumbers = filteredUsers.map((u) =>
      String(u.Mobile_Number).trim()
    );

    const existingUsers = await UserModel.findAll({
      where: { Mobile_Number: mobileNumbers },
      raw: true,
    });

    const existingMap = {};
    existingUsers.forEach((u) => {
      existingMap[String(u.Mobile_Number).trim()] = u;
    });

    let updatedCount = 0;
    let insertedUsers = [];

    for (let row of filteredUsers) {
      const mobile = String(row.Mobile_Number).trim();
      const userPin = row.User_Pin ? String(row.User_Pin).trim() : "5314"; // default

      if (existingMap[mobile]) {
        // update
        const dbUser = existingMap[mobile];
        const updateData = {
          User_Name: row.User_Name || dbUser.User_Name,
          Father_Name: row.Father_Name || dbUser.Father_Name,
          Village_Town_City: row.Village_Town_City || dbUser.Village_Town_City,
          Pin_Code: row.Pin_Code || dbUser.Pin_Code,
          Email_ID: row.Email_ID || dbUser.Email_ID,
          User_Pin: userPin || dbUser.User_Pin,
          Role_ID: row.Role_ID || dbUser.Role_ID,
          WhatsApp_Number: row.WhatsApp_Number || dbUser.WhatsApp_Number,
          Max_Image_Allowed: row.Max_Image_Allowed || dbUser.Max_Image_Allowed,
          Is_Active:
            typeof row.Is_Active !== "undefined"
              ? Number(row.Is_Active)
              : dbUser.Is_Active,
          Update_By_User: row.Update_By_User || "GeeCom Admin",
        };

        let hasChange = false;
        for (let key in updateData) {
          if (updateData[key] !== dbUser[key]) {
            hasChange = true;
            break;
          }
        }

        if (hasChange) {
          await UserModel.update(updateData, {
            where: { Mobile_Number: mobile },
          });
          updatedCount++;
        }
      } else {
        // insert
        insertedUsers.push({
          User_Name: row.User_Name,
          Mobile_Number: mobile,
          Father_Name: row.Father_Name || "",
          Village_Town_City: row.Village_Town_City || "",
          Pin_Code: row.Pin_Code || "",
          Email_ID: row.Email_ID || "",
          User_Pin: userPin,
          Role_ID: row.Role_ID || 1,
          WhatsApp_Number: row.WhatsApp_Number || "",
          Max_Image_Allowed: row.Max_Image_Allowed || 1,
          Is_Active:
            typeof row.Is_Active !== "undefined" ? Number(row.Is_Active) : 1,
          Add_By_User: row.Add_By_User || "GeeCom Admin",
          Update_By_User: row.Update_By_User || "GeeCom Admin",
        });
      }
    }

    // Bulk insert
    let insertedCount = 0;
    if (insertedUsers.length > 0) {
      const inserted = await UserModel.bulkCreate(insertedUsers, {
        validate: true,
      });
      insertedCount = inserted.length;
    }

    // ✅ Response में success + invalid दोनों info भेजो
    return res.status(200).send({
      status: 200,
      message: `Updated ${updatedCount}, Inserted ${insertedCount} successfully.`,
      invalidPins: invalidPins.length > 0 ? invalidPins : [],
    });
  } catch (error) {
    console.error("Bulk user update/insert error:", error);
    if (error.name === "SequelizeValidationError") {
      return res.status(400).send({
        status: 400,
        message: "Validation error",
        data: error.errors.map((e) => e.message),
      });
    }
    return res.status(500).send({
      status: 500,
      message: "Something went wrong",
      data: "",
    });
  }
};
//========================cropQuestionCategory===============================

// Get All Crop Categories in Questions (POST API)
exports.getAllCropCategoriesInQuestions = async (req, res) => {
  try {
    const categories = await CropCategoryMaster.findAll({
      where: {
        Is_Active: 1,
      },
      attributes: ["Crop_Stages_ID", "Crop_Category_Name", "Sort_Order"],
      order: [["Sort_Order", "ASC"]],
    });

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Error in getAllCropCategoriesInQuestions:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

exports.insertCropCategoryMaster = async (req, res) => {
  try {
    const {
      Crop_Category_Name,
      Crop_Category_Image,
      Crop_Category_Description,
      Add_By_User,
    } = req.body;

    // 🔍 Check duplicate name
    const exists = await CropCategoryMaster.findOne({
      where: { Crop_Category_Name: Crop_Category_Name.trim() },
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Crop category name already exists.",
      });
    }

    const newCategory = await CropCategoryMaster.create({
      Crop_Category_Name: Crop_Category_Name.trim(),
      Crop_Category_Image: Crop_Category_Image || null, // store uploaded image
      Crop_Category_Description: Crop_Category_Description || "",
      Add_By_User,
    });

    res.status(200).json({
      success: true,
      message: "Crop Category created successfully",
      data: newCategory,
    });
  } catch (error) {
    console.error("❌ Error inserting crop category:", error);
    res.status(500).json({
      success: false,
      message: "Failed to insert crop category",
      error: error.message,
    });
  }
};

// ✅ Update Crop Category (trimmed + case-insensitive duplicate check)
exports.updateCropCategoryMaster = async (req, res) => {
  try {
    const {
      Crop_Stages_ID,
      Crop_Category_Description,
      Crop_Category_Name,
      ...updateData
    } = req.body;

    if (!Crop_Stages_ID) {
      return res.status(400).json({
        success: false,
        message: "Crop_Stages_ID is required to update the record.",
      });
    }

    const category = await CropCategoryMaster.findByPk(Crop_Stages_ID);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Crop category not found.",
      });
    }

    // 🔍 Duplicate name check (exclude current ID, case-insensitive)
    if (Crop_Category_Name) {
      const duplicate = await CropCategoryMaster.findOne({
        where: {
          Crop_Stages_ID: { [Op.ne]: Crop_Stages_ID },
          [Op.and]: where(
            fn("lower", fn("trim", col("Crop_Category_Name"))),
            Crop_Category_Name.trim().toLowerCase()
          ),
        },
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Another crop category with the same name already exists.",
        });
      }
    }

    // ✅ Update record
    await category.update({
      ...updateData,
      Crop_Category_Name:
        Crop_Category_Name?.trim() || category.Crop_Category_Name,
      Crop_Category_Description:
        Crop_Category_Description ?? category.Crop_Category_Description,
    });

    res.status(200).json({
      success: true,
      message: "Crop category updated successfully.",
      data: category,
    });
  } catch (error) {
    console.error("❌ Error updating crop category:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update crop category.",
      error: error.message,
    });
  }
};

// ✅ Get all Crop Categories with pagination + search
exports.getAllCropCategoryMasters = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";

    const offset = (page - 1) * limit;

    const whereClause = search
      ? {
          Crop_Category_Name: {
            [Op.like]: `%${search}%`,
          },
        }
      : {};

    const { rows, count } = await CropCategoryMaster.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [["Sort_Order", "ASC"]],
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages,
    });
  } catch (error) {
    console.error("❌ Error fetching crop categories:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ✅ Toggle Is_Active status
exports.ActiveInactiveCropCategoryStatus = async (req, res) => {
  try {
    const { Crop_Stages_ID, Is_Active, Update_By_User } = req.body;

    const result = await CropCategoryMaster.update(
      {
        Is_Active,
        Update_By_User: Update_By_User || "system",
      },
      {
        where: { Crop_Stages_ID },
      }
    );

    if (result[0] === 1) {
      res.status(200).json({
        success: true,
        message: "Crop category status updated successfully",
        data: req.body,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Crop category not found or already updated",
      });
    }
  } catch (error) {
    console.error("❌ Error updating crop category status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//===================Message===========================
// Insert new MasterMessage
exports.insertMasterMessage = async (req, res) => {
  try {
    const {
      Org_Code,
      Subject,
      Message_Text,
      Is_Active,
      Add_By_User,
      Update_By_User,
    } = req.body;

    if (!Subject) {
      return res.status(400).json({
        status: 400,
        message: "Org_Code and Subject are required",
      });
    }
    const cleanMessage = Message_Text.replace(/<[^>]*>/g, "").trim();

    const newMessage = await MasterMessage.create({
      Org_Code,
      Subject,
      Message_Text: cleanMessage,
      Is_Active: Is_Active ?? 1,
      Add_By_User,
      Update_By_User,
    });

    res.status(200).json({
      status: 200,
      message: "Inserted successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("Insert MasterMessage Error:", error);
    res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};

// Update MasterMessage
exports.updateMasterMessage = async (req, res) => {
  try {
    const {
      Message_ID,
      Org_Code,
      Subject,
      Message_Text,
      Is_Active,
      Add_By_User,
      Update_By_User,
    } = req.body;

    if (!Message_ID) {
      return res.status(400).json({ message: "Message_ID is required" });
    }

    const message = await MasterMessage.findByPk(Message_ID);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    await message.update({
      Org_Code,
      Subject,
      Message_Text,
      Is_Active,
      Add_By_User,
      Update_By_User,
    });

    res.status(200).json({
      status: 200,
      message: "Message updated successfully",
      data: message,
    });
  } catch (error) {
    console.error("Update MasterMessage Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get MasterMessages with pagination + search
exports.getMasterMessages = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";

    const offset = (page - 1) * limit;

    const whereClause = search
      ? {
          [Op.or]: [
            { Subject: { [Op.like]: `%${search}%` } },
            { Message_Text: { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { rows, count } = await MasterMessage.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [["Message_ID", "DESC"]],
    });

    res.status(200).json({
      status: 200,
      message: "Fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get MasterMessages Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Toggle Active/Inactive
exports.activeInactiveMasterMessage = async (req, res) => {
  try {
    const { Message_ID, Is_Active, Update_By_User } = req.body;

    // Validate input
    if (!Message_ID || typeof Is_Active === "undefined") {
      return res.status(400).json({
        status: 400,
        message: "Message_ID and Is_Active are required",
        data: null,
      });
    }

    // Check if record exists
    const record = await MasterMessage.findByPk(Message_ID);

    if (!record) {
      console.log("Record not found for ID:", Message_ID);
      return res.status(404).json({
        status: 404,
        message: "Master Message not found",
        data: null,
      });
    }

    // Prepare update
    const updateData = {
      Is_Active,
      Update_By_User: Update_By_User || "System",
    };

    console.log("Update Data:", updateData);

    // Perform update
    const [rowsAffected] = await MasterMessage.update(updateData, {
      where: { Message_ID },
    });

    // Respond
    if (rowsAffected === 1) {
      return res.status(200).json({
        status: 200,
        message: "Master Message status updated successfully",
        data: {
          Message_ID,
          Is_Active,
        },
      });
    } else {
      return res.status(200).json({
        status: 200,
        message: "No changes made — status was already the same.",
        data: {
          Message_ID,
          Is_Active,
        },
      });
    }
  } catch (error) {
    console.error("🔥 Error in activeInactiveMasterMessage:", error);
    return res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//========================getMessageUser============================
exports.getAllActiveMasterMessage = async (req, res) => {
  try {
    const data = await MasterMessage.findAll({
      where: {
        Is_Active: 1,
      },
      attributes: ["Message_ID", "Subject", "Message_Text"],
      include: [
        {
          model: UserMessage,
          as: "userMessages",
          attributes: [],
        },
      ],
      order: [["Message_ID", "ASC"]],
    });

    res.status(200).json({
      success: true,
      message: "Fetched all active master messages successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching master messages:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching master messages",
      error,
    });
  }
};

exports.getAllActiveUsers = async (req, res) => {
  try {
    const data = await UserModel.findAll({
      where: {
        Is_Active: 1,
        Role_ID: 1,
      },
      attributes: ["User_ID", "User_Name"],
      include: [
        {
          model: UserMessage,
          as: "userMessages",
          attributes: [],
        },
      ],
      order: [["User_ID", "ASC"]],
    });

    res.status(200).json({
      success: true,
      message: "Fetched all crop categories with products successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching crop categories:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching categories",
      error,
    });
  }
};

//=======================

// send message to multiple users
exports.sendMessageToUser = async (req, res) => {
  try {
    const { Message_ID, User_IDs, Org_Code, Add_By_User, Update_By_User } =
      req.body;

    // Validate required fields
    if (!Message_ID || !User_IDs || !Add_By_User) {
      return res.status(400).json({
        status: 400,
        message: "All required fields must be provided",
        data: null,
      });
    }

    const usersArray = Array.isArray(User_IDs) ? User_IDs : [User_IDs];
    const createdMessages = [];

    for (let i = 0; i < usersArray.length; i++) {
      const messageData = {
        Message_ID,
        Org_Code: Org_Code || "", // optional
        User_ID: usersArray[i],
        Add_By_User,
        Update_By_User: Update_By_User || null,
      };
      const item = await UserMessage.create(messageData);
      createdMessages.push(item);
    }

    res.status(200).json({
      status: 200,
      message: "Messages sent successfully",
      data: createdMessages,
    });
  } catch (err) {
    console.error("Error sending messages:", err);
    res.status(500).json({
      status: 500,
      message: "Something went wrong",
      data: err.message,
    });
  }
};

// Get MasterMessages with pagination + search
exports.getMasterMessages = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";

    const offset = (page - 1) * limit;

    const whereClause = search
      ? {
          [Op.or]: [
            { Subject: { [Op.like]: `%${search}%` } },
            { Message_Text: { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { rows, count } = await MasterMessage.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [["Message_ID", "DESC"]],
    });

    res.status(200).json({
      status: 200,
      message: "Fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get MasterMessages Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

//===================POP MASTER=======================================
exports.insertPopDocument = async (req, res) => {
  try {
    const {
      Crop_list_ID,
      Pop_Title,
      Add_By_User,
      DocumentLink1,
      DocumentLink2,
      DocumentLink3,
      ImageLink1,
      ImageLink2,
      VideoLink1,
      VideoLink2,
    } = req.body;

    // ✅ Required validations only for mandatory fields
    if (!Crop_list_ID)
      return res
        .status(400)
        .json({ success: false, message: "Crop_list_ID is required" });

    if (!Add_By_User)
      return res
        .status(400)
        .json({ success: false, message: "Add_By_User is required" });

    if (!Pop_Title || Pop_Title.trim() === "")
      return res
        .status(400)
        .json({ success: false, message: "Pop_Title is required" });

    // ✅ Validate Crop_list_ID exists
    const crop = await CropMaster.findOne({ where: { Crop_list_ID } });
    if (!crop)
      return res
        .status(400)
        .json({ success: false, message: "Invalid Crop_list_ID" });

    // ✅ Create record (Crop_Name remove kar do if not needed in table)
    const popRecord = await PopMaster.create({
      Crop_list_ID,
      Pop_Title,
      DocumentLink1: DocumentLink1?.trim() || null,
      DocumentLink2: DocumentLink2?.trim() || null,
      DocumentLink3: DocumentLink3?.trim() || null,
      ImageLink1: ImageLink1?.trim() || null,
      ImageLink2: ImageLink2?.trim() || null,
      VideoLink1: VideoLink1?.trim() || null,
      VideoLink2: VideoLink2?.trim() || null,
      Is_Active: 1,
      Add_By_User,
      Update_By_User: null,
    });

    // ✅ Fetch full record with crop details
    const savedRecord = await PopMaster.findByPk(popRecord.Pop_ID, {
      include: {
        model: CropMaster,
        as: "crop",
        attributes: ["Crop_list_ID", "Crop_Name"], // 🟢 no extra space
      },
    });

    return res.status(201).json({
      success: true,
      message: "POP document inserted successfully",
      data: savedRecord,
    });
  } catch (error) {
    console.error("Error inserting POP document:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

// ✅ Get all POP Documents with pagination + search + active filter
exports.getPopDocuments = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";
    const isActive = req.body.isActive;

    const offset = (page - 1) * limit;

    // ✅ Where Clause
    const whereClause = {};

    if (isActive !== undefined && isActive !== "") {
      whereClause.Is_Active = isActive;
    }

    if (search) {
      whereClause[Op.or] = [
        { Pop_Title: { [Op.like]: `%${search}%` } },
        // { Crop_Name: { [Op.like]: %${search}% } },
        { Add_By_User: { [Op.like]: `%${search}%` } },
      ];
    }

    // ✅ Query with include
    const { rows, count } = await PopMaster.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: CropMaster,
          as: "crop",
          attributes: ["Crop_List_ID", "Crop_Name", "Crop_Image"],
        },
      ],
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    const totalPages = Math.ceil(count / limit);

    // ✅ Response
    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages,
    });
  } catch (error) {
    console.error("❌ Error fetching POP documents:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//update api
exports.updatePopDocument = async (req, res) => {
  try {
    const { Pop_ID, mode } = req.body;

    if (!Pop_ID) {
      return res
        .status(400)
        .json({ success: false, message: "Pop_ID is required" });
    }

    // GET mode
    if (mode === "get") {
      const popDoc = await PopMaster.findByPk(Pop_ID, {
        include: {
          model: CropMaster,
          as: "crop",
          attributes: ["Crop_list_ID", "Crop_Name"],
        },
      });
      if (!popDoc)
        return res
          .status(404)
          .json({ success: false, message: "POP document not found" });

      return res.status(200).json({ success: true, data: popDoc });
    }

    // UPDATE mode
    if (mode === "update") {
      const {
        Pop_Title,
        DocumentLink1,
        DocumentLink2,
        DocumentLink3,
        ImageLink1,
        ImageLink2,
        VideoLink1,
        VideoLink2,
        Update_By_User,
        Crop_list_ID,
      } = req.body;

      const popDoc = await PopMaster.findByPk(Pop_ID);
      if (!popDoc)
        return res
          .status(404)
          .json({ success: false, message: "POP document not found" });

      // Determine Crop_Name if Crop_list_ID is provided
      let cropName = popDoc.Crop_Name;
      if (typeof Crop_list_ID !== "undefined" && Crop_list_ID !== null) {
        const crop = await CropMaster.findOne({ where: { Crop_list_ID } });
        if (!crop)
          return res
            .status(400)
            .json({ success: false, message: "Invalid Crop_list_ID" });
        cropName = crop.Crop_Name;
      }

      // Build update object dynamically
      const updateData = {
        Pop_Title:
          typeof Pop_Title !== "undefined" ? Pop_Title : popDoc.Pop_Title,
        DocumentLink1:
          typeof DocumentLink1 !== "undefined"
            ? DocumentLink1
            : popDoc.DocumentLink1,
        DocumentLink2:
          typeof DocumentLink2 !== "undefined"
            ? DocumentLink2
            : popDoc.DocumentLink2,
        DocumentLink3:
          typeof DocumentLink3 !== "undefined"
            ? DocumentLink3
            : popDoc.DocumentLink3,
        ImageLink1:
          typeof ImageLink1 !== "undefined" ? ImageLink1 : popDoc.ImageLink1,
        ImageLink2:
          typeof ImageLink2 !== "undefined" ? ImageLink2 : popDoc.ImageLink2,
        VideoLink1:
          typeof VideoLink1 !== "undefined" ? VideoLink1 : popDoc.VideoLink1,
        VideoLink2:
          typeof VideoLink2 !== "undefined" ? VideoLink2 : popDoc.VideoLink2,
        Crop_list_ID:
          typeof Crop_list_ID !== "undefined"
            ? Crop_list_ID
            : popDoc.Crop_list_ID,
        Crop_Name: cropName,
        Update_By_User:
          typeof Update_By_User !== "undefined"
            ? Update_By_User
            : popDoc.Update_By_User,
      };

      // Perform update
      await popDoc.update(updateData);

      // Fetch updated record
      const updatedRecord = await PopMaster.findByPk(Pop_ID, {
        include: {
          model: CropMaster,
          as: "crop",
          attributes: ["Crop_list_ID", "Crop_Name"],
        },
      });

      return res.status(200).json({
        success: true,
        message: "POP document updated successfully",
        data: updatedRecord,
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid mode. Use 'get' or 'update'.",
    });
  } catch (error) {
    console.error("Error in managePopDocument:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

exports.ActiveInactivePopDocumentStatus = async (req, res) => {
  try {
    const { id, Is_Active } = req.body; // Expect frontend to send desired status

    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "ID is required" });
    }

    const popDoc = await PopMaster.findByPk(id);

    if (!popDoc) {
      return res
        .status(404)
        .json({ success: false, message: "POP document not found" });
    }

    // Update status with the value sent from frontend
    await popDoc.update({ Is_Active });

    const updatedRecord = await PopMaster.findByPk(id, {
      include: {
        model: CropMaster,
        as: "crop",
        attributes: ["Crop_list_ID", "Crop_Name"],
      },
    });

    res.status(200).json({
      success: true,
      message: `POP document ${
        Is_Active ? "activated" : "deactivated"
      } successfully`,
      data: updatedRecord,
    });
  } catch (error) {
    console.error("Error toggling POP document status:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

//====================AddopQuestionMaster========================

exports.insertAddopMaster = async (req, res) => {
  try {
    const data = req.body;

    // ✅ Basic validation
    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty",
      });
    }

    // ✅ Required fields validation
    if (!data.User_ID || !data.Addop_Question_By_Farmer) {
      return res.status(400).json({
        success: false,
        message: "User ID and question are required",
      });
    }

    // ✅ Duplicate check
    const existing = await AddopQuestionMaster.findOne({
      where: {
        User_ID: data.User_ID,
        Addop_Question_By_Farmer: data.Addop_Question_By_Farmer,
      },
    });

    if (existing) {
      // ✅ Send custom code for frontend alert
      return res.status(409).json({
        success: false,
        message: "यह प्रश्न पहले से मौजूद है",
        errorCode: "DUPLICATE_QUESTION",
      });
    }

    // ✅ Create new question
    const newQuestionMaster = await AddopQuestionMaster.create(data);

    res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: newQuestionMaster,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "यह प्रश्न पहले से मौजूद है",
        errorCode: "DUPLICATE_QUESTION",
      });
    }

    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.errors.map((e) => e.message),
        errorCode: "VALIDATION_ERROR",
      });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID or foreign key constraint",
        errorCode: "FOREIGN_KEY_ERROR",
      });
    }

    console.error("❌ Error inserting question:", error);
    res.status(500).json({
      success: false,
      message: "Failed to insert question",
      error:
        process.env.NODE_ENV === "production"
          ? "Internal server error"
          : error.message,
      errorCode: "INTERNAL_ERROR",
    });
  }
};

exports.getAllAddopQuestions = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const offset = (page - 1) * limit;
    const search = req.body.search?.trim() || "";

    // ✅ base where condition
    let whereCondition = { Is_Not_Resolved: 0 };

    // ✅ search condition
    if (search) {
      whereCondition = {
        ...whereCondition,
        [Op.or]: [
          { Addop_Question_By_Farmer: { [Op.like]: `%${search}%` } },
          { "$User.User_Name$": { [Op.like]: `%${search}%` } },
        ],
      };
    }

    // ✅ query
    const { rows, count } = await AddopQuestionMaster.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      include: [
        {
          model: db.User,
          as: "User",
          attributes: ["User_ID", "User_Name", "Mobile_Number"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      status: 200,
      success: true,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      data: rows,
    });
  } catch (error) {
    console.error("❌ Error fetching Addop questions:", error);
    res.status(500).json({
      status: 500,
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.deleteAddopMasterQuestonById = async (req, res) => {
  try {
    const { Addop_ID } = req.body;

    // ✅ Check if ID is provided
    if (!Addop_ID) {
      return res.status(400).json({
        success: false,
        message: "Addop_ID is required",
      });
    }

    // ✅ Find the record
    const addop = await AddopQuestionMaster.findByPk(Addop_ID);

    // ✅ If not found
    if (!addop) {
      return res.status(404).json({
        success: false,
        message: "Addop Question not found",
      });
    }

    // ✅ Delete record
    await addop.destroy();

    res.status(200).json({
      success: true,
      message: "Addop Question deleted successfully",
    });
  } catch (error) {
    console.error("❌ Error deleting Addop Question:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete Addop Question",
      error: error.message,
    });
  }
};

///// toggle is not resolve///
exports.changeStatusOfIsNotResolvedInAddopMaster = async (req, res) => {
  try {
    const { Addop_ID } = req.body;

    // ✅ Check if ID is provided
    if (!Addop_ID) {
      return res.status(400).json({
        success: false,
        message: "Addop_ID is required",
      });
    }

    // ✅ Find the record by ID
    const question = await AddopQuestionMaster.findOne({ where: { Addop_ID } });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    // ✅ Toggle the value
    const updatedStatus = question.Is_Not_Resolved === 1 ? 0 : 1;

    // ✅ Update record in DB
    await question.update({ Is_Not_Resolved: updatedStatus });

    res.status(200).json({
      success: true,
      message: "Question status updated successfully",
      data: {
        Addop_ID,
        Is_Not_Resolved: updatedStatus,
      },
    });
  } catch (error) {
    console.error("❌ Error toggling Is_Not_Resolved:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.toggleAddopQuestionIsActivestatusInAddopMaster = async (req, res) => {
  try {
    const { Addop_ID } = req.body;

    // ✅ Check if ID is provided
    if (!Addop_ID) {
      return res.status(400).json({
        success: false,
        message: "Addop_ID is required",
      });
    }

    // ✅ Find the record by ID
    const addop = await AddopQuestionMaster.findByPk(Addop_ID);

    // ✅ If not found
    if (!addop) {
      return res.status(404).json({
        success: false,
        message: "Addop Question not found",
      });
    }

    // ✅ Toggle Is_Active status
    addop.Is_Active = addop.Is_Active === 1 ? 0 : 1;

    // ✅ Save updated record
    await addop.save();

    res.status(200).json({
      success: true,
      message: `Addop Question ${
        addop.Is_Active === 1 ? "activated" : "deactivated"
      } successfully`,
      data: addop,
    });
  } catch (error) {
    console.error("❌ Error toggling Is_Active:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle Is_Active status",
      error: error.message,
    });
  }
};

exports.getAddopQuestionForAnswer = async (req, res) => {
  try {
    const { Addop_ID } = req.body;

    // ✅ Validation
    if (!Addop_ID) {
      return res
        .status(400)
        .json({ success: false, message: "Addop_ID is required" });
    }

    // ✅ Question fetch
    const question = await AddopQuestionMaster.findOne({
      where: { Addop_ID },
    });

    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    // ✅ Update Is_Addop = 1 in CropQuestionAnswerMaster
    await CropQuestionAnswerMaster.update(
      { Is_Addop: 1 },
      { where: { Question_Text: question.Addop_Question_By_Farmer } }
    );

    // ✅ Send back response for autofill
    return res.status(200).json({
      success: true,
      data: {
        Question_Text: question.Addop_Question_By_Farmer,
        Crop_list_ID: null,
        Crop_QuestionCategory_ID: null,
      },
    });
  } catch (error) {
    console.error("❌ Error in getAddopQuestionForAnswer:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

//=========================USER API FUNCTION ============================================

//===================User Login=insertAddopMaster================

exports.userLogin = async (req, res) => {
  try {
    const { Mobile_Number, User_Pin } = req.body;

    // Step 1: Validate Mobile_Number
    if (!Mobile_Number) {
      return res.status(400).json({
        success: false,
        message: "📱 Mobile number is required",
      });
    }

    // Step 2: Check user in DB
    const user = await UserModel.findOne({ where: { Mobile_Number } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Mobile number is not registered",
      });
    }

    // Step 3: Check if user is active
    if (user.Is_Active !== 1) {
      return res.status(403).json({
        success: false,
        message: "Your account is not active. Please contact support.",
      });
    }

    // Step 4: Check Role_ID (only 1 or 3)
    if (user.Role_ID !== 1 && user.Role_ID !== 3) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You don’t have permission to login.",
      });
    }

    // Step 5: Check if PIN login is enabled
    const pinSetting = await FunctionalitySettingMaster.findOne({
      where: { functionality_name: "enable_pin_login", is_active: 1 },
    });

    const pinRequired = !!pinSetting; // true if flag=1, false if flag=0

    if (pinRequired) {
      // PIN is required
      if (!User_Pin) {
        return res.status(400).json({
          success: false,
          message: "User PIN is required",
        });
      }

      // Check if PIN matches
      if (user.User_Pin !== User_Pin) {
        return res.status(401).json({
          success: false,
          message: "Invalid PIN",
        });
      }
    }

    // Success response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        User_Name: user.User_Name,
        Role_ID: user.Role_ID,
        User_ID: user.User_ID,
        Mobile_Number: user.Mobile_Number,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again later.",
    });
  }
};

exports.pinLoginFlag = async (req, res) => {
  try {
    // Step 1: Check if "enable_pin_login" is active
    const pinSetting = await FunctionalitySettingMaster.findOne({
      where: { functionality_name: "enable_pin_login", is_active: 1 },
    });

    // Step 2: Respond with flag (1 = show pin field, 0 = hide)
    res.status(200).json({
      success: true,
      flag: pinSetting ? 1 : 0,
    });
  } catch (error) {
    console.error("Error in pinLoginFlag:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};
// get messages for a user.
exports.getUserMessages = async (req, res) => {
  try {
    const User_ID = req.body?.User_ID || req.query?.User_ID;
    console.log("Received User_ID:", User_ID);

    if (!User_ID) {
      console.log("User_ID missing from request");
      return res
        .status(400)
        .json({ status: 400, message: "User_ID is required", data: null });
    }

    const messages = await UserMessage.findAll({
      where: { User_ID },
      include: [
        {
          model: MasterMessage,
          as: "masterMessage",
          attributes: ["Message_Text", "Subject", "Is_Active"],
          where: { Is_Active: 1 },
          required: false,
        },
      ],
      order: [["User_Message_ID", "DESC"]],
    });

    res.status(200).json({
      status: 200,
      message: messages.length ? "User Messages" : "No messages found",
      data: messages,
    });
  } catch (err) {
    console.error("Error in getUserMessage:", err);
    res
      .status(500)
      .json({ status: 500, message: "Server error", data: err.message });
  }
};

exports.messageReadStaus = async (req, res) => {
  try {
    let User_Message_ID = req.body.User_Message_ID;
    let Is_Read = req.body.Is_Read;
    let Add_Update_By_User = req.body.Add_Update_By_User;

    let updateData = {
      Is_Read: Is_Read,
      Update_By_User: Add_Update_By_User,
    };

    let updateDataCheck = await UserMessage.update(updateData, {
      where: {
        User_Message_ID: User_Message_ID,
      },
    });

    if (updateDataCheck) {
      let response = {
        status: 200,
        message: "Status change successfully",
        data: req.body,
      };
      res.send(response);
    } else {
      let response = {
        status: 404,
        message: "Something went wrong",
        data: "",
      };
      res.send(response);
    }
  } catch (err) {
    //console.log(err);
    let response = {
      status: 404,
      message: "Something went wrong",
      data: "",
    };
    res.send(response);
  }
};

//messageUnreadCount api
exports.messageUnreadCount = async (req, res) => {
  try {
    let User_ID = req.body.User_ID;

    let countMessage = await UserMessage.count({
      where: {
        User_ID: User_ID,
        Is_Read: 0,
        Is_Active: 1,
      },
    });

    if (countMessage) {
      let response = {
        status: 200,
        message: "Total Unread message count",
        data: countMessage,
      };
      res.send(response);
    } else {
      let response = {
        status: 200,
        message: "all message are read",
        data: "0",
      };
      res.send(response);
    }
  } catch (err) {
    let response = {
      status: 404,
      message: "Something went wrong",
      data: "",
    };
    res.send(response);
  }
};

// ✅ Insert new address
exports.insertUserAddress = async (req, res) => {
  try {
    const { User_ID, ...data } = req.body;

    if (!User_ID) {
      return res.status(400).json({
        success: false,
        message: "User_ID is required",
      });
    }

    const newAddress = await UserAddressInfo.create({ ...data, User_ID });

    res.status(200).json({
      success: true,
      message: "Address added successfully",
      data: newAddress,
    });
  } catch (error) {
    console.error("❌ Error inserting address:", error);
    res.status(500).json({
      success: false,
      message: "Failed to insert address",
      error: error.message,
    });
  }
};

// ✅ Get all addresses for a given user with pagination
exports.getAllUserAddresses = async (req, res) => {
  try {
    const { User_ID, page = 1, limit = 10, search } = req.body;

    if (!User_ID) {
      return res.status(400).json({
        success: false,
        message: "User_ID is required",
      });
    }

    const offset = (page - 1) * limit;

    const whereClause = { User_ID };

    // Optional search by city or pincode
    if (search) {
      whereClause[Op.or] = [
        { city: { [Op.like]: `%${search}%` } },
        { pincode: { [Op.like]: `%${search}%` } },
      ];
    }

    const { rows, count } = await UserAddressInfo.findAndCountAll({
      where: whereClause,
      include: limit,
      offset,
      order: [["address_ID", "DESC"]],
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages,
    });
  } catch (error) {
    console.error("❌ Error fetching addresses:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ✅ Update an address by address_id
exports.updateUserAddress = async (req, res) => {
  try {
    const { User_ID, address_ID, ...updateData } = req.body;

    if (!User_ID || !address_ID) {
      return res.status(400).json({
        success: false,
        message: "User_ID and address_ID are required",
      });
    }

    const address = await UserAddressInfo.findOne({
      where: { address_ID, User_ID },
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found for this user",
      });
    }

    await address.update(updateData);

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    });
  } catch (error) {
    console.error("❌ Error updating address:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update address",
      error: error.message,
    });
  }
};

// Controller method
exports.getUserAddressByUserID = async (req, res) => {
  try {
    const { User_ID } = req.body;

    if (!User_ID) {
      return res.status(400).json({
        success: false,
        message: "User_ID is required",
      });
    }

    const address = await UserAddressInfo.findOne({
      where: { User_ID },
      order: [["address_ID", "DESC"]], // latest address
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "No address found for this user",
      });
    }

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error("❌ Error fetching user address:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.getDropdownData = async (req, res) => {
  try {
    const [areaUnits, users, qualities, qtyUnits, varieties, crop] =
      await Promise.all([
        areaUnitMaster.findAll({
          where: { Is_Active: 1 },
          attributes: ["Area_Unit_ID", "Area_Name"],
        }),
        UserModel.findAll({
          where: { Is_Active: 1 },
          attributes: ["User_ID", "User_Name"],
        }),
        QualityMaster.findAll({
          where: { Is_Active: 1 },
          attributes: ["Product_Quality_ID", "Product_Quality_Name"],
        }),
        QuantityUnitMaster.findAll({
          where: { Is_Active: 1 },
          attributes: ["Qty_Unit_ID", "Qty_Unit_Name"],
        }),
        FpoVarietyMaster.findAll({
          where: { Is_Active: 1 },
          attributes: ["Variety_ID", "Variety_Name", "Crop_ID"],
        }),
        CropProductMaster.findAll({
          where: { Is_Active: 1 },
          attributes: ["Crop_ID", "Crop_Name"],
        }),
      ]);

    res.status(200).json({
      success: true,
      message: "Fetched all dropdown data successfully",
      data: {
        areaUnits,
        users,
        qualities,
        qtyUnits,
        varieties,
        crop,
      },
    });
  } catch (error) {
    console.error("Error fetching dropdown data:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching dropdown data",
      error,
    });
  }
};

// ✅ Get only Descriptions for dropdown
exports.getYearSeasonDescriptions = async (req, res) => {
  try {
    const descriptions = await YearSeasonMaster.findAll({
      attributes: ["Year_Season_ID", "Description"], // only fetch ID & Description
      where: { Is_Active: 1 }, // only active records (optional)
      order: [["Year_Season_ID", "ASC"]],
    });

    res.status(200).json({
      success: true,
      message: "Descriptions fetched successfully",
      data: descriptions,
    });
  } catch (error) {
    console.error("❌ Error fetching descriptions:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch descriptions",
      error: error.message,
    });
  }
};

exports.getAllAddopQuestionsAndAnswers = async (req, res) => {
  try {
    // ✅ Extract params safely
    const page = parseInt(req.body.page, 10) || 1;
    const limit = parseInt(req.body.limit, 10) || 10;
    const search = req.body.search?.trim() || "";
    const Crop_list_ID = req.body.Crop_list_ID
      ? Number(req.body.Crop_list_ID)
      : null;
    const Crop_QuestionCategory_ID = req.body.Crop_QuestionCategory_ID
      ? Number(req.body.Crop_QuestionCategory_ID)
      : null;

    const offset = (page - 1) * limit;

    // ✅ Build WHERE clause dynamically
    const whereClause = {
      Is_Addop: 1, // Only fetch Addop entries
    };

    // ✅ Add search filter if provided
    if (search) {
      whereClause[Op.or] = [
        { Question_Text: { [Op.like]: `%${search}% ` } },
        { Answer_Text: { [Op.like]: `%${search}% ` } },

        { "$crop_master.Crop_Name$": { [Op.like]: `%${search}%` } },
        {
          "$CropCategory.Crop_Category_Name$": {
            [Op.like]: `%${search}%`,
          },
        },
      ];
    }

    // ✅ Add Crop_list_ID filter if provided
    if (Crop_list_ID) {
      whereClause.Crop_list_ID = Crop_list_ID;
    }

    // ✅ Add Crop_QuestionCategory_ID filter if provided
    if (Crop_QuestionCategory_ID) {
      whereClause.Crop_QuestionCategory_ID = Crop_QuestionCategory_ID;
    }

    // ✅ Fetch data
    const { rows, count } = await CropQuestionAnswerMaster.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: CropMaster,
          as: "CropMaster",
          attributes: ["Crop_list_ID", "Crop_Name"],
        },
        {
          model: CropQuestionCategoryMaster,
          as: "CropQuestionCategory",
          attributes: ["Crop_QuestionCategory_ID", "Crop_Stages_ID"],
          include: [
            {
              model: CropCategoryMaster,
              as: "CropCategory",
              attributes: ["Crop_Category_Name"],
            },
          ],
        },
      ],
      limit,
      offset,
      order: [["Crop_QuestionAnswer_ID", "ASC"]],
      logging: console.log, // ✅ Debug final SQL in console
    });

    // ✅ Send response
    return res.status(200).json({
      status: 200,
      message: "Fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get QA List Error:", error);
    return res.status(500).json({
      status: 500,
      message: "Internal Server Error",
    });
  }
};

exports.createVarietyRequest = async (req, res) => {
  try {
    const { Crop_ID, requested_variety_name, requested_by, Add_By_User } =
      req.body;

    if (!Crop_ID || !requested_variety_name || !requested_by || !Add_By_User) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newRequest = await VarietyRequest.create({
      Crop_ID,
      requested_variety_name,
      requested_by,
      Add_By_User,
    });

    res.status(201).json({
      message: "Variety Request submitted successfully",
      data: newRequest,
    });
  } catch (error) {
    console.error("Error creating variety request:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.insertEstimation = async (req, res) => {
  try {
    const {
      Org_Code,
      User_ID,
      Year_Season_ID,
      Crop_ID,
      Variety_ID,
      Product_Quality_ID,
      Area,
      Qty_Unit_ID,
      Area_Unit_ID,
      Estimation_Production_From,
      Estimation_Production_To,
      Actual_Production,
      Self_Consumption,
      Sell_Qty,
      Available_Surpluss,
      Remarks,
      Rate,
      Review_Completed,
      Add_By_User,
      Update_By_User,
    } = req.body;

    // Validate required fields
    if (
      !User_ID ||
      !Year_Season_ID ||
      !Crop_ID ||
      !Variety_ID ||
      !Product_Quality_ID ||
      !Add_By_User
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // ✅ Duplicate check (User + Crop + Variety should be unique)
    const existing = await EstimationProduction.findOne({
      where: {
        User_ID,
        Crop_ID,
        Variety_ID,
        Year_Season_ID,
        Is_Active: 1, // ✅ sirf active record ke liye check karega
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "आपने पहले ही इस फसल और वेरायटी का अनुमानित उत्पादन भरा है। (You have already entered this Crop + Variety.)",
      });
    }

    const newEstimation = await EstimationProduction.create({
      Org_Code,
      User_ID,
      Year_Season_ID,
      Crop_ID,
      Variety_ID,
      Product_Quality_ID,
      Area,
      Qty_Unit_ID,
      Area_Unit_ID,
      Estimation_Production_From,
      Estimation_Production_To,
      Actual_Production,
      Self_Consumption,
      Sell_Qty,
      Available_Surpluss,
      Remarks,
      Rate,
      Review_Completed: Review_Completed || 0,
      Add_By_User,
      Update_By_User,
    });

    res.status(201).json({
      success: true,
      message: "Estimation record created successfully",
      data: newEstimation,
    });
  } catch (error) {
    console.error("Error creating estimation:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while creating estimation",
      error,
    });
  }
};

// ✅ Get All / Search EstimationProduction
exports.getAllEstimation = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";
    const User_ID = req.body.User_ID; // 👈 frontend से आएगा
    const Year_Season_ID = req.body.Year_Season_ID; // 👈 frontend से आएगा अब
    // console.log("User_ID:", User_ID, "Season_ID:", Season_ID);

    const offset = (page - 1) * limit;

    // 🔹 where clause में User_ID और Season_ID डालो
    const whereClause = {
      ...(User_ID ? { User_ID } : {}), // अगर User_ID आया है तो filter करो
      ...(Year_Season_ID ? { Year_Season_ID } : {}), // 👈 अब direct YearSeason ID से filter होगा
      ...(search
        ? {
            [Op.or]: [
              // Main table fields
              { Remarks: { [Op.like]: `%${search}%` } },
              // ✅ Number fields ko string me cast karke search
              // ✅ Number fields cast to CHAR
              where(cast(col("Rate"), "CHAR"), { [Op.like]: `%${search}%` }),
              where(cast(col("Estimation_Production_From"), "CHAR"), {
                [Op.like]: `%${search}%`,
              }),
              where(cast(col("Estimation_Production_To"), "CHAR"), {
                [Op.like]: `%${search}%`,
              }),
              where(cast(col("Actual_Production"), "CHAR"), {
                [Op.like]: `%${search}%`,
              }),
              where(cast(col("Self_Consumption"), "CHAR"), {
                [Op.like]: `%${search}%`,
              }),
              where(cast(col("Sell_Qty"), "CHAR"), {
                [Op.like]: `%${search}%`,
              }),
              where(cast(col("Available_Surpluss"), "CHAR"), {
                [Op.like]: `%${search}%`,
              }),
              // Joins
              { "$yearSeason.Description$": { [Op.like]: `%${search}%` } },
              { "$crop.Crop_Name$": { [Op.like]: `%${search}%` } },
              { "$variety.Variety_Name$": { [Op.like]: `%${search}%` } },
              {
                "$quality.Product_Quality_Name$": { [Op.like]: `%${search}%` },
              },
              { "$qtyUnit.Qty_Unit_Name$": { [Op.like]: `%${search}%` } },
              { "$areaUnit.Area_Name$": { [Op.like]: `%${search}%` } },
            ],
          }
        : {}),
    };

    const { rows, count } = await EstimationProduction.findAndCountAll({
      where: whereClause,
      include: [
        { model: db.User, as: "user", attributes: ["User_ID", "User_Name"] },
        {
          model: db.YearSeasonMaster,
          as: "yearSeason",
          attributes: ["Year_Season_ID", "Description"],
        },
        {
          model: db.CropProductMaster,
          as: "crop",
          attributes: ["Crop_ID", "Crop_Name"],
        },
        {
          model: db.FpoVarietyMaster,
          as: "variety",
          attributes: ["Variety_ID", "Variety_Name"],
        },
        {
          model: db.QualityMaster,
          as: "quality",
          attributes: ["Product_Quality_ID", "Product_Quality_Name"],
        },
        {
          model: db.QuantityUnitMaster,
          as: "qtyUnit",
          attributes: ["Qty_Unit_ID", "Qty_Unit_Name"],
        },
        {
          model: db.areaUnitMaster,
          as: "areaUnit",
          attributes: ["Area_Unit_ID", "Area_Name"],
        },
      ],
      limit,
      offset,
      order: [["Estimation_Production_ID", "DESC"]],
      distinct: true, // 👈 join में count सही आए इसके लिए
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages,
    });
  } catch (error) {
    console.error("❌ Error fetching EstimationProduction:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ✅ Update EstimationProduction by ID
exports.updateEstimation = async (req, res) => {
  try {
    const { Estimation_Production_ID, ...updateData } = req.body;

    if (!Estimation_Production_ID) {
      return res.status(400).json({
        success: false,
        message: "Estimation_Production_ID is required to update the record.",
      });
    }

    const estimation = await EstimationProduction.findByPk(
      Estimation_Production_ID
    );

    if (!estimation) {
      return res.status(404).json({
        success: false,
        message: "Estimation record not found.",
      });
    }

    await estimation.update(updateData);

    res.status(200).json({
      success: true,
      message: "Estimation updated successfully.",
      data: estimation,
    });
  } catch (error) {
    console.error("❌ Error updating EstimationProduction:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update Estimation.",
      error: error.message,
    });
  }
};

// ✅ Toggle Is_Active status of EstimationProduction
exports.activeInactiveEstimation = async (req, res) => {
  try {
    const { Estimation_Production_ID, Is_Active, Update_By_User } = req.body;

    if (!Estimation_Production_ID) {
      return res.status(400).json({
        success: false,
        message: "Estimation_Production_ID is required to toggle status.",
      });
    }

    const result = await EstimationProduction.update(
      {
        Is_Active,
        Update_By_User: Update_By_User || "system",
      },
      { where: { Estimation_Production_ID } }
    );

    if (result[0] === 1) {
      res.status(200).json({
        success: true,
        message: "Estimation status updated successfully",
        data: { Estimation_Production_ID, Is_Active },
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Estimation not found or already updated",
      });
    }
  } catch (error) {
    console.error("❌ Error toggling EstimationProduction status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getCropProductionRecords = async (req, res) => {
  try {
    const {
      page: reqPage,
      limit: reqLimit,
      search,
      User_ID,
      Year_Season_ID,
    } = req.body;

    const page = reqPage ? parseInt(reqPage) : 1;
    const limit = reqLimit ? parseInt(reqLimit) : 10;
    const offset = (page - 1) * limit;

    const { Op } = require("sequelize");

    // 🔹 Build where clause
    const whereClause = {
      ...(User_ID ? { User_ID } : {}),
    };

    // 🔹 Search filter (only on string/text fields)

    const monthMap = {
      1: "January",
      2: "February",
      3: "March",
      4: "April",
      5: "May",
      6: "June",
      7: "July",
      8: "August",
      9: "September",
      10: "October",
      11: "November",
      12: "December",
    };

    const weekMap = {
      1: "पहला सप्ताह (1st Week) - तारीख 1 से 5",
      2: "दूसरा सप्ताह (2nd Week) - तारीख 6 से 10",
      3: "तीसरा सप्ताह (3rd Week) - तारीख 11 से 15",
      4: "चौथा सप्ताह (4th Week) - तारीख 16 से 20",
      5: "पाँचवाँ सप्ताह (5th Week) - तारीख 21 से 25",
      6: "छठा सप्ताह (6th Week) - तारीख 26 से 31",
    };

    const lowerSearch = search?.toLowerCase() || "";

    const monthMatch = Object.entries(monthMap).find(([id, label]) =>
      label.toLowerCase().includes(lowerSearch)
    );
    const weekMatch = Object.entries(weekMap).find(([id, label]) =>
      label.toLowerCase().includes(lowerSearch)
    );

    const searchFilter = search
      ? {
          [Op.or]: [
            { "$crops.Crop_Name$": { [Op.like]: `%${search}%` } },
            { "$variety.Variety_Name$": { [Op.like]: `%${search}%` } },
            { "$quality.Product_Quality_Name$": { [Op.like]: `%${search}%` } },
            { "$qtyUnit.Qty_Unit_Name$": { [Op.like]: `%${search}%` } },
            { Remarks: { [Op.like]: `%${search}%` } },

            // ✅ Year, Qty, Rate string search
            Sequelize.where(Sequelize.cast(Sequelize.col("Year"), "CHAR"), {
              [Op.like]: `%${search}%`,
            }),
            Sequelize.where(
              Sequelize.cast(Sequelize.col("Available_Qty"), "CHAR"),
              {
                [Op.like]: `%${search}%`,
              }
            ),
            Sequelize.where(Sequelize.cast(Sequelize.col("Rate"), "CHAR"), {
              [Op.like]: `%${search}%`,
            }),

            // ✅ Month name search → map to Month_ID
            monthMatch ? { Month_ID: parseInt(monthMatch[0]) } : null,

            // ✅ Week label search → map to Weak_ID
            weekMatch ? { Weak_ID: parseInt(weekMatch[0]) } : null,
          ].filter(Boolean), // null values hata do
        }
      : {};

    // 🔹 Fetch data with relations included
    const { count, rows } = await OtherCropProductionModel.findAndCountAll({
      where: { ...whereClause, ...searchFilter },
      include: [
        {
          model: CropProductMaster,
          as: "crops",
          attributes: ["Crop_ID", "Crop_Name"],
          required: false,
        },
        {
          model: FpoVarietyMaster,
          as: "variety",
          attributes: ["Variety_ID", "Variety_Name"],
          required: false,
        },
        {
          model: QualityMaster,
          as: "quality",
          attributes: ["Product_Quality_ID", "Product_Quality_Name"],
          required: false,
        },
        {
          model: QuantityUnitMaster,
          as: "qtyUnit",
          attributes: ["Qty_Unit_ID", "Qty_Unit_Name"],
          required: false,
        },
      ],
      limit,
      offset,
      order: [["Other_Crop_Production_ID", "DESC"]],
      distinct: true, // ✅ Correct count when joins used
    });

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      message: "Fetched Other Crop Production records successfully",
    });
  } catch (error) {
    console.error("❌ Error fetching Other Crop Production:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.insertSeasonalCrop = async (req, res) => {
  try {
    const {
      Org_Code,
      User_ID,
      Year,
      Month_ID,
      Weak_ID,
      Crop_ID,
      Variety_ID,
      Product_Quality_ID,
      Available_Qty,
      Qty_Unit_ID,
      No_Of_Weak,
      Rate,
      Review_Completed,
      Remarks,
      Add_By_User,
      Update_By_User,
    } = req.body;

    if (!No_Of_Weak || !Weak_ID) {
      return res.status(400).json({
        success: false,
        message: "Weak_ID and No_Of_Weak are required",
      });
    }

    let month = Month_ID;
    let week = Weak_ID;
    let year = Year;

    const records = [];

    for (let i = 0; i < No_Of_Weak; i++) {
      // 🔍 Duplicate check
      const existing = await OtherCropProductionModel.findOne({
        where: {
          Org_Code,
          User_ID,
          Year: year,
          Month_ID: month,
          Weak_ID: week,
          Crop_ID,
          Variety_ID,
          Product_Quality_ID,
        },
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: `डुप्लिकेट एंट्री मिली! फसल पहले से ही सप्ताह ${currentWeek}, महीने ${Month_ID}, वर्ष ${Year} के लिए मौजूद है। (Duplicate entry found! Crop already exists for Week ${currentWeek}, Month ${Month_ID}, Year ${Year})`,
        });
      }

      // ✅ Record create
      records.push({
        Org_Code,
        User_ID,
        Year: year,
        Month_ID: month,
        Weak_ID: week,
        Crop_ID,
        Variety_ID,
        Product_Quality_ID,
        Available_Qty,
        Qty_Unit_ID,
        No_Of_Weak,
        Rate,
        Review_Completed: Review_Completed || 0,
        Remarks: Remarks || null,
        Add_By_User,
        Update_By_User: Update_By_User || "",
      });

      // 🔄 Next Week Calculation
      week++;
      if (week > 6) {
        week = 1;
        month++;
        if (month > 12) {
          month = 1;
          year++; // Year bhi increase ho jayega
        }
      }
    }

    const created = await OtherCropProductionModel.bulkCreate(records);

    res.status(200).json({
      success: true,
      message: `${created.length} records created successfully`,
      data: created,
    });
  } catch (error) {
    console.error("❌ Error inserting multiple weeks:", error);
    res.status(500).json({
      success: false,
      message: "Failed to insert records",
      error: error.message,
    });
  }
};

//Toggle Active/Inactive
exports.activeInactiveSeasonalCrop = async (req, res) => {
  try {
    const { Other_Crop_Production_ID, Is_Active, Update_By_User } = req.body;

    //  Validate input
    if (!Other_Crop_Production_ID || typeof Is_Active === "undefined") {
      return res.status(400).json({
        status: 400,
        message: "Other_Crop_Production_ID and Is_Active are required",
        data: null,
      });
    }

    // Check if record exists
    const record = await OtherCropProductionModel.findByPk(
      Other_Crop_Production_ID
    );

    if (!record) {
      console.log("Record not found for ID:", Other_Crop_Production_ID);
      return res.status(404).json({
        status: 404,
        message: "Question/Answer not found",
        data: null,
      });
    }

    //  Prepare update
    const updateData = {
      Is_Active: Is_Active,
      Update_By_User: Update_By_User || "System",
    };

    //Perform update
    const [rowsAffected] = await OtherCropProductionModel.update(updateData, {
      where: { Other_Crop_Production_ID },
    });

    //Respond
    if (rowsAffected === 1) {
      return res.status(200).json({
        status: 200,
        message: "Sesaonal Crop status updated successfully",
        data: {
          Other_Crop_Production_ID,
          Is_Active,
        },
      });
    } else {
      return res.status(200).json({
        status: 200,
        message: "No changes made — status was already the same.",
        data: {
          Other_Crop_Production_ID,
          Is_Active,
        },
      });
    }
  } catch (error) {
    console.error("🔥 Error in activeInactiveQuestionAnswer:", error);
    return res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.updateSeasonalCrop = async (req, res) => {
  try {
    const { Other_Crop_Production_ID } = req.body;

    // Validate
    if (!Other_Crop_Production_ID) {
      return res.status(400).json({
        status: 400,
        message: "Other_Crop_Production_ID is required",
        data: null,
      });
    }

    // Find record
    const record = await OtherCropProductionModel.findByPk(
      Other_Crop_Production_ID
    );

    if (!record) {
      return res.status(404).json({
        status: 404,
        message: "Other Crop Production record not found",
        data: null,
      });
    }

    // 🔍 Duplicate check (ignore current record)
    const duplicate = await OtherCropProductionModel.findOne({
      where: {
        Org_Code: req.body.Org_Code || record.Org_Code,
        User_ID: req.body.User_ID || record.User_ID,
        Year: req.body.Year || record.Year,
        Month_ID: req.body.Month_ID || record.Month_ID,
        Weak_ID: req.body.Weak_ID || record.Weak_ID,
        Crop_ID: req.body.Crop_ID || record.Crop_ID,
        Variety_ID: req.body.Variety_ID || record.Variety_ID,
        Product_Quality_ID:
          req.body.Product_Quality_ID || record.Product_Quality_ID,
        Other_Crop_Production_ID: { $ne: Other_Crop_Production_ID }, // exclude current
      },
    });

    if (duplicate) {
      return res.status(400).json({
        status: 400,
        message:
          "Duplicate entry! Same Crop already exists for this Week, Month & Year.",
        data: null,
      });
    }

    // ✅ Update record (only provided fields)
    await record.update({
      Org_Code: req.body.Org_Code || record.Org_Code,
      User_ID: req.body.User_ID || record.User_ID,
      Year: req.body.Year || record.Year,
      Month_ID: req.body.Month_ID || record.Month_ID,
      Weak_ID: req.body.Weak_ID || record.Weak_ID,
      Crop_ID: req.body.Crop_ID || record.Crop_ID,
      Variety_ID: req.body.Variety_ID || record.Variety_ID,
      Product_Quality_ID:
        req.body.Product_Quality_ID || record.Product_Quality_ID,
      Available_Qty: req.body.Available_Qty || record.Available_Qty,
      Qty_Unit_ID: req.body.Qty_Unit_ID || record.Qty_Unit_ID,
      No_Of_Weak: req.body.No_Of_Weak || record.No_Of_Weak,
      Rate: req.body.Rate || record.Rate,
      Review_Completed: req.body.Review_Completed ?? record.Review_Completed,
      Remarks: req.body.Remarks || record.Remarks,
      Is_Active: req.body.Is_Active ?? record.Is_Active,
      Update_By_User: req.body.Update_By_User || "System",
    });

    return res.status(200).json({
      status: 200,
      message: "Seasonal Crop updated successfully",
      data: record,
    });
  } catch (error) {
    console.error("🔥 Error in updateSeasonalCrop:", error);
    return res.status(500).json({
      status: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// controllers/uploadController.js
exports.uploadImageOnly = (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    // Return file info (you can save file path in DB if needed)
    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      filePath: `${req.file.filename}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.uploadCropCategoryImage = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      fileName: req.file.filename,
      filePath: `${req.file.filename}`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//
exports.didYouMean = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "Query is required",
      });
    }

    let originalQuery = query.trim();
    let suggestion = null;

    // Step 1: Check if "Did You Mean" is active
    const didYouMeanSetting = await FunctionalitySettingMaster.findOne({
      where: { functionality_name: "did_you_mean", is_active: 1 },
    });

    if (didYouMeanSetting) {
      try {
        const suggestionResult = await getHindiSuggestion(originalQuery);
        if (suggestionResult && suggestionResult !== originalQuery) {
          suggestion = suggestionResult.trim().replace(/[।.]+$/, "");
        }
      } catch (err) {
        console.error("Suggestion API error:", err.message);
      }
    }

    // Step 2: Return only suggestion (no DB search)
    res.status(200).json({
      success: true,
      originalQuery,
      suggestion,
    });
  } catch (error) {
    console.error("Error in Did You Mean:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

exports.getUniversalSearch = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";
    const {
      Crop_list_ID,
      Crop_QuestionCategory_ID,
      Is_Addop,
      Is_Active,
      startDate,
      endDate,
    } = req.body;

    const offset = (page - 1) * limit;

    const whereClause = {};

    // 🔍 General search
    if (search) {
      whereClause[Op.or] = [
        { Question_Text: { [Op.like]: `%${search}%` } },
        { Answer_Text: { [Op.like]: `%${search}%` } },
        { "$CropMaster.Crop_Name$": { [Op.like]: `%${search}%` } },
        {
          "$CropQuestionCategory.CropCategory.Crop_Category_Name$": {
            [Op.like]: `%${search}%`,
          },
        },
      ];
    }

    // ✅ Filters
    if (Crop_list_ID) whereClause.Crop_list_ID = Crop_list_ID;
    if (Crop_QuestionCategory_ID)
      whereClause.Crop_QuestionCategory_ID = Crop_QuestionCategory_ID;
    if (typeof Is_Addop !== "undefined")
      whereClause.Is_Addop = Boolean(Is_Addop);
    if (typeof Is_Active !== "undefined")
      whereClause.Is_Active = Boolean(Is_Active);
    if (startDate && endDate) {
      whereClause.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    const { rows, count } = await CropQuestionAnswerMaster.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: CropMaster,
          as: "CropMaster",
          required: false, // 🔹 Important for search to work on association
          attributes: ["Crop_list_ID", "Crop_Name"],
        },
        {
          model: CropQuestionCategoryMaster,
          as: "CropQuestionCategory",
          required: false, // 🔹 Important
          attributes: ["Crop_QuestionCategory_ID", "Crop_Stages_ID"],
          include: [
            {
              model: CropCategoryMaster,
              as: "CropCategory",
              required: false, // 🔹 Important
              attributes: ["Crop_Category_Name"],
            },
          ],
        },
      ],
      limit,
      offset,
      distinct: true,
      order: [["Crop_QuestionAnswer_ID", "DESC"]],
    });

    res.status(200).json({
      status: 200,
      message: "Fetched successfully",
      data: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get QA List Error:", error.message, error.stack);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.getAllFarmerCrops = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const offset = (page - 1) * limit;
    const { Year_Season_ID, search } = req.body;

    if (!Year_Season_ID) {
      return res
        .status(400)
        .json({ success: false, message: "Year_Season_ID is required" });
    }

    // Construct where clause
    const whereClause = {
      Year_Season_ID,
    };

    const searchClause = search
      ? {
          [Op.or]: [
            { "$user.User_Name$": { [Op.like]: `%${search}%` } },
            { "$user.Mobile_Number$": { [Op.like]: `%${search}%` } },
            { "$crop.Crop_Name$": { [Op.like]: `%${search}%` } },
            { "$variety.Variety_Name$": { [Op.like]: `%${search}%` } },
            { "$quality.Product_Quality_Name$": { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { rows } = await EstimationProduction.findAndCountAll({
      where: { ...whereClause, ...searchClause },
      include: [
        {
          model: UserModel,
          as: "user",
          attributes: ["User_ID", "User_Name", "Mobile_Number"],
          include: [
            {
              model: UserAddressInfo,
              as: "addresses",
              attributes: ["Block_Tehsil", "District", "State", "PinCode"],
              where: { Is_Active: 1 },
              required: false,
            },
          ],
        },
        {
          model: CropProductMaster,
          as: "crop",
          attributes: ["Crop_ID", "Crop_Name"],
        },
        {
          model: FpoVarietyMaster,
          as: "variety",
          attributes: ["Variety_ID", "Variety_Name"],
        },
        {
          model: QualityMaster,
          as: "quality",
          attributes: ["Product_Quality_ID", "Product_Quality_Name"],
        },
        {
          model: QuantityUnitMaster,
          as: "qtyUnit",
          attributes: ["Qty_Unit_ID", "Qty_Unit_Name"],
        },
        {
          model: areaUnitMaster,
          as: "areaUnit",
          attributes: ["Area_Unit_ID", "Area_Name"],
        },
      ],
      order: [["Estimation_Production_ID", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    if (!rows.length) {
      return res
        .status(404)
        .json({ success: false, message: "No farmers found" });
    }

    // Group crops by user
    const groupedData = rows.reduce((acc, record) => {
      const userId = record.user?.User_ID;
      if (!userId) return acc;

      if (!acc[userId]) {
        acc[userId] = {
          User_ID: record.user.User_ID,
          User_Name: record.user.User_Name,
          Mobile_Number: record.user.Mobile_Number,
          Address: record.user.addresses?.[0] || {},
          crops: [],
        };
      }

      acc[userId].crops.push({
        Crop: record.crop?.Crop_Name,
        Variety: record.variety?.Variety_Name,
        Quality: record.quality?.Product_Quality_Name,
        Area: record.Area,
        Area_Unit: record.areaUnit?.Area_Name,
        Qty_Unit: record.qtyUnit?.Qty_Unit_Name,
        Estimation_From: record.Estimation_Production_From,
        Estimation_To: record.Estimation_Production_To,
        Actual_Production: record.Actual_Production,
        Sell_Qty: record.Sell_Qty,
        Self_Consumption: record.Self_Consumption,
        Available_Surpluss: record.Available_Surpluss,
        Rate: record.Rate,
        Remarks: record.Remarks,
      });

      return acc;
    }, {});

    // Total crops across all farmers
    const totalCropsCount = Object.values(groupedData).reduce(
      (sum, farmer) => sum + farmer.crops.length,
      0
    );

    res.status(200).json({
      success: true,
      data: Object.values(groupedData),
      totalRecords: totalCropsCount, // ✅ total number of crops
      totalPages: Math.ceil(totalCropsCount / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: err.message,
    });
  }
};

exports.getAllUserAddressesWithUser = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 10;
    const search = req.body.search?.trim() || "";

    const offset = (page - 1) * limit;

    const whereClause = search
      ? {
          [Op.or]: [
            { Village_City: { [Op.like]: `%${search}%` } },
            { District: { [Op.like]: `%${search}%` } },
            { State: { [Op.like]: `%${search}%` } },
            { Block_Tehsil: { [Op.like]: `%${search}%` } },
            { address_Line1: { [Op.like]: `%${search}%` } },
            { address_Line2: { [Op.like]: `%${search}%` } },
            { address_Line3: { [Op.like]: `%${search}%` } },
            Sequelize.where(Sequelize.cast(Sequelize.col("PinCode"), "CHAR"), {
              [Op.like]: `%${search}%`,
            }),
            { "$user.User_Name$": { [Op.like]: `%${search}%` } },
            Sequelize.where(
              Sequelize.cast(Sequelize.col("user.Mobile_Number"), "CHAR"),
              { [Op.like]: `%${search}%` }
            ),
          ],
        }
      : {};

    const { rows, count } = await UserAddressInfo.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: UserModel,
          as: "user",
          attributes: ["User_ID", "User_Name", "Mobile_Number"],
          required: true,
        },
      ],

      limit,
      offset,
      order: [["address_ID", "DESC"]],
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      success: true,
      data: rows,
      totalRecords: count,
      totalPages,
    });
  } catch (error) {
    console.error("❌ Error fetching addresses with user:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.getCropAllFarmerProductionRecords = async (req, res) => {
  try {
    const { Year, Month_ID } = req.body;

    if (!Year || !Month_ID) {
      return res.status(400).json({
        success: false,
        message: "Year and Month_ID are required",
      });
    }

    // Calculate date range for next 12 months
    let startYear = parseInt(Year);
    let startMonth = parseInt(Month_ID);

    const months = [];
    for (let i = 0; i < 12; i++) {
      let month = startMonth + i;
      let year = startYear;
      if (month > 12) {
        month = month % 12 === 0 ? 12 : month % 12;
        year = startYear + Math.floor((startMonth + i - 1) / 12);
      }
      months.push({ Year: year, Month_ID: month });
    }

    // Build Sequelize OR condition for 12 months
    const whereClause = months.map((m) => ({
      Year: m.Year,
      Month_ID: m.Month_ID,
    }));

    // Fetch all records for these months
    const records = await OtherCropProductionModel.findAll({
      where: {
        [Sequelize.Op.or]: whereClause,
      },
      include: [
        {
          model: CropProductMaster,
          as: "crops",
          attributes: ["Crop_ID", "Crop_Name"],
        },
        {
          model: FpoVarietyMaster,
          as: "variety",
          attributes: ["Variety_ID", "Variety_Name"],
        },
        {
          model: QualityMaster,
          as: "quality",
          attributes: ["Product_Quality_ID", "Product_Quality_Name"],
        },
        {
          model: QuantityUnitMaster,
          as: "qtyUnit",
          attributes: ["Qty_Unit_ID", "Qty_Unit_Name"],
        },
        { model: UserModel, as: "users", attributes: ["User_ID", "User_Name"] },
      ],
      order: [
        ["User_ID", "ASC"],
        ["Other_Crop_Production_ID", "DESC"],
      ],
    });

    // Group records by user
    const grouped = {};
    records.forEach((rec) => {
      const userId = rec.users.User_ID;
      if (!grouped[userId]) {
        grouped[userId] = {
          User_ID: rec.users.User_ID,
          User_Name: rec.users.User_Name,
          crops: [],
        };
      }
      grouped[userId].crops.push({
        Other_Crop_Production_ID: rec.Other_Crop_Production_ID,
        Year: rec.Year,
        Month_ID: rec.Month_ID,
        Weak_ID: rec.Weak_ID,
        Crop: rec.crops,
        Variety: rec.variety,
        Quality: rec.quality,
        Available_Qty: rec.Available_Qty,
        Qty_Unit: rec.qtyUnit,
        Rate: rec.Rate,
        Review_Completed: rec.Review_Completed,
        Remarks: rec.Remarks,
        Is_Active: rec.Is_Active,
      });
    });

    const result = Object.values(grouped);

    res.status(200).json({
      success: true,
      data: result,
      totalRecords: records.length, // total crops across all users
      message: `Fetched all crop records for 12 months from ${Month_ID}/${Year} successfully`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.getFarmerLandDropdownData = async (req, res) => {
  try {
    // Fetch only active area units
    const areaUnits = await areaUnitMaster.findAll({
      where: { Is_Active: 1 },
      attributes: ["Area_Unit_ID", "Area_Name"],
    });

    res.status(200).json({
      success: true,
      message: "Fetched farmer land dropdown data successfully",
      data: {
        areaUnits, // no 'users' here
      },
    });
  } catch (error) {
    console.error("Error fetching dropdown data:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching farmer land dropdown data",
      error: error.message,
    });
  }
};

exports.insertFarmerLandInformation = async (req, res) => {
  try {
    const {
      User_ID,
      Land_Name,
      Land_Area,
      Area_Unit_ID,
      Latitude,
      Longitude,
      Add_By_User,
    } = req.body;

    if (!User_ID || !Land_Name || !Land_Area || !Area_Unit_ID) {
      return res.status(400).json({
        success: false,
        message: "User_ID, Land_Name, Land_Area and Area_Unit_ID are required",
      });
    }

    const newLand = await farmerLandInformation.create({
      User_ID,
      Land_Name,
      Land_Area,
      Area_Unit_ID,
      Latitude,
      Longitude,
      Add_By_User,
      Is_Active: 1,
    });

    res.status(201).json({
      success: true,
      message: "Farmer land information created successfully",
      data: newLand,
    });
  } catch (error) {
    console.error("Error creating farmer land:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while creating farmer land information",
      error: error.message,
    });
  }
};

exports.updateFarmerLandInformation = async (req, res) => {
  try {
    const {
      Land_ID, // <-- add this
      User_ID,
      Land_Name,
      Land_Area,
      Area_Unit_ID,
      Latitude,
      Longitude,
      Add_By_User,
    } = req.body;

    if (!Land_ID) {
      // <-- check Land_ID, not User_ID
      return res.status(400).json({ message: "Land_ID is required" });
    }

    const user = await farmerLandInformation.findByPk(Land_ID);

    if (!user) {
      return res.status(404).json({ message: "FarmerLand not found" });
    }

    await user.update({
      Land_Name,
      Land_Area,
      Area_Unit_ID,
      Latitude,
      Longitude,
      Add_By_User,
    });

    return res.status(200).json({
      status: 200,
      message: "FarmerLand updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Update FarmerLand Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.getAllFarmerLandInformation = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 100;
    const search = req.body.search?.trim() || "";
    const landId = req.body.Land_ID || null;
    const userId = req.body.User_ID || null;
    const offset = (page - 1) * limit;

    // ---- WHERE CLAUSE ----
    const whereClause = {};

    if (userId) whereClause.User_ID = userId;
    if (landId) whereClause.Land_ID = landId;
    if (search && !landId) {
      whereClause[Op.or] = [{ Land_Name: { [Op.like]: `%${search}%` } }];
    }

    // ---- QUERY ----
    const { rows, count } = await farmerLandInformation.findAndCountAll({
      where: whereClause,
      limit: landId ? undefined : limit,
      offset: landId ? undefined : offset,
      order: [["Land_ID", "DESC"]],
      include: [
        {
          model: areaUnitMaster,
          as: "areaUnit",
          attributes: ["Area_Unit_ID", "Area_Name"],
        },
        {
          model: UserModel, // ✅ Use UserModel here
          as: "user",
          attributes: ["User_ID", "User_Name"],
        },
      ],
    });

    return res.status(200).json({
      status: 200,
      message: "FarmerLand Data fetched successfully",
      data: rows,
      total: count,
      totalPages: landId ? 1 : Math.ceil(count / limit),
      currentPage: landId ? 1 : page,
    });
  } catch (error) {
    console.error("🔥 FarmerLand Error Full:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.ActiveInactiveFarmerLandInformation = async (req, res) => {
  try {
    const { Land_ID, Is_Active, Update_By_User } = req.body;

    const result = await farmerLandInformation.update(
      {
        Is_Active,
        Update_By_User: Update_By_User || "system",
      },
      {
        where: { Land_ID },
      }
    );

    if (result[0] === 1) {
      res.status(200).json({
        success: true,
        message: "FamerLand status updated successfully",
        data: req.body,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "FamerLand not found or already updated",
      });
    }
  } catch (error) {
    console.error("❌ Error updating FamerLand status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getAllFarmersAndUsersLandDetails = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;
    const limit = parseInt(req.body.limit) || 100;
    const offset = (page - 1) * limit;
    const { search, isActive } = req.body;

    // ---- WHERE CLAUSE ----
    const whereClause = {};
    if (typeof isActive !== "undefined") whereClause.Is_Active = isActive;

    if (search) {
      whereClause[Op.or] = [
        { Land_Name: { [Op.like]: `%${search}%` } },
        { "$user.User_Name$": { [Op.like]: `%${search}%` } },
      ];
    }

    const { rows } = await farmerLandInformation.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: UserModel,
          as: "user",
          attributes: ["User_ID", "User_Name", "Mobile_Number"],
        },
        {
          model: areaUnitMaster,
          as: "areaUnit",
          attributes: ["Area_Unit_ID", "Area_Name"],
        },
      ],
      order: [["Land_ID", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    if (!rows.length) {
      return res
        .status(404)
        .json({ success: false, message: "No records found" });
    }

    // ---- Group by user & filter only active lands ----
    const groupedData = rows.reduce((acc, land) => {
      const userId = land.user?.User_ID;
      if (!userId) return acc;

      // Skip inactive lands
      if (land.Is_Active !== 1) return acc;

      if (!acc[userId]) {
        acc[userId] = {
          User_ID: land.user.User_ID,
          User_Name: land.user.User_Name,
          Mobile_Number: land.user.Mobile_Number,
          lands: [],
        };
      }

      acc[userId].lands.push({
        Land_ID: land.Land_ID,
        Land_Name: land.Land_Name,
        Land_Area: land.Land_Area,
        Area_Unit: land.areaUnit?.Area_Name,
        Latitude: land.Latitude,
        Longitude: land.Longitude,
        Is_Active: land.Is_Active,
      });

      return acc;
    }, {});

    const totalLands = Object.values(groupedData).reduce(
      (sum, user) => sum + user.lands.length,
      0
    );

    res.status(200).json({
      success: true,
      data: Object.values(groupedData),
      totalRecords: totalLands,
      totalPages: Math.ceil(totalLands / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
};
