import { AxiosResponse } from "axios";
import axiosInstance from "../actions/axios";

// Crop Master Data Interface
export interface CropMasterData {
  Crop_list_ID?: number;
  Crop_ID?: string | null;
  Crop_Name: string;
  Crop_Description?: string;
  Is_Active?: number;
  Add_By_User?: string;
  Update_By_User?: string;
  Crop_Image: File | null; // 👈 this makes TS happy
}

// Response type for list API
export interface CropMasterListResponse {
  data: CropMasterData[];
  totalRecords: number;
  totalPages: number;
}

// Insert Crop Master (with FormData)
// After
// Insert crop (no file upload)
export const insertCropMaster = (data: any) => {
  return axiosInstance.post("/insertCropMaster", data); // JSON body
};

export const updateCropMaster = (data: any) => {
  return axiosInstance.post("/updateCropMaster", data); // JSON body
};
// Fetch Crop Master (with pagination + search)
export const fetchCropMaster = (
  page: number,
  limit: number,
  search: string
): Promise<AxiosResponse<CropMasterListResponse>> => {
  return axiosInstance.post("/getAllCropMaster", { page, limit, search });
};

// Toggle Crop Master status
export const toggleCropMasterStatus = (
  Crop_list_ID: number,
  Is_Active: number,
  Update_By_User: string
): Promise<AxiosResponse<any>> => {
  return axiosInstance.post("/ActiveInactiveCropMaster", {
    Crop_list_ID,
    Is_Active,
    Update_By_User,
  });
};

// ✅ Get Active Crop Product Masters for dropdown
export const fetchActiveCropProducts = (): Promise<
  AxiosResponse<{
    success: boolean;
    data: { Crop_ID: number; Crop_Name: string }[];
  }>
> => {
  return axiosInstance.post("/getAllActiveCropProductMaster");
};

// Data Interface
export interface CropQuestionCategoryData {
  Crop_QuestionCategory_ID?: number;
  Crop_list_ID: number;
  Crop_Category_Name: string;
  Is_Active?: number;
  Add_By_User?: string;
  Update_By_User?: string;
}

// Response type for list API
export interface CropQuestionCategoryListResponse {
  data: CropQuestionCategoryData[];
  totalRecords: number;
  totalPages: number;
}

// ✅ Insert
export const insertCropQuestionCategory = (
  data: CropQuestionCategoryData
): Promise<AxiosResponse<any>> => {
  return axiosInstance.post("/insertCropQuestionCategory", data);
};

// ✅ Update
export const updateCropQuestionCategory = (
  data: CropQuestionCategoryData
): Promise<AxiosResponse<any>> => {
  return axiosInstance.post("/updateCropQuestionCategory", data);
};

// export const fetchCropQuestionCategories = (
//   page: number,
//   limit: number,
//   search: string
// ) => {
//   return axiosInstance.post("/getAllCropQuestionCategories", {
//     page,
//     limit,
//     search,
//   });
// };

export const fetchCropQuestionCategories = (
  page: number,
  limit: number,
  search: string = "",
  filters: { Crop_list_ID?: string; Crop_Category_ID?: string } = {}
) => {
  return axiosInstance.post("/getAllCropQuestionCategories", {
    page,
    limit,
    search,
    ...filters, // include crop/category IDs if provided
  });
};

export const toggleCropQuestionCategoryStatus = (
  Crop_QuestionCategory_ID: number,
  Is_Active: number,
  Updated_By: string
) => {
  return axiosInstance.post("/activeInactiveCropQuestionCategory", {
    Crop_QuestionCategory_ID,
    Is_Active,
    Updated_By,
  });
};

// // ✅ Get Active Crop Masters for dropdown
export const GetAllCropQuestionCategories = async (data = {}) => {
  return axiosInstance.post("/getAllCropQuestionCategories", data);
};
// //for testing

export const GetAllCropCategoriesInQuestions = async (data = {}) => {
  return axiosInstance.post("/getAllCropCategoriesInQuestions", data);
};

export const GetAllActiveCropQuestionCategoryMaster = async (cropId: any) => {
  return axiosInstance.post("/getAllActiveCropQuestionCategoryMaster", {
    Crop_list_ID: cropId, // ✅ Body me bhejna hai
  });
};

// 🔹 Get All Active Crop Master
export const GetAllActiveCropMaster = async () => {
  return axiosInstance.post("/getAllActiveCropMaster");
};

// POST APIs — body ke saath
export const UpdateQuestionAnswerMaster = async (data = {}) => {
  return axiosInstance.post("/updateQuestionAnswerMaster", data);
};

export const InsertQuestionAnswerMaster = async (data = {}) => {
  return axiosInstance.post("/insertQuestionAnswerMaster", data);
};

export const GetQuestionAnswersMaster = async (data = {}) => {
  return axiosInstance.post("/getQuestionAnswersMaster", data);
};

export const ActiveInactiveQuestionAnswerMaster = async (data = {}) => {
  return axiosInstance.post("/activeInactiveQuestionAnswerMaster", data);
};

export const UploadBulkUsers = async (excelFile: File) => {
  const formData = new FormData();
  formData.append("Excel_Upload_Reference", excelFile);

  return axiosInstance.post("/bulkUploadUsers", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const CreateUser = async (data = {}) => {
  return axiosInstance.post("/insertUser", data);
};

export const UpdateUser = async (data = {}) => {
  return axiosInstance.post("/updateUser", data);
};

export const GetUsers = async (data = {}) => {
  return axiosInstance.post("/getUsers", data);
};

export const getAdminUsers = async (data = {}) => {
  return axiosInstance.post("/getAdminUsers", data);
};

export const ActiveInactiveUser = async (data = {}) => {
  return axiosInstance.post("/activeInactiveUser", data);
};

export const AdminLogin = async (data = {}) => {
  return axiosInstance.post("/adminLogin", data);
};

// ✅ Get Active Users
export const fetchActiveUsers = (): Promise<
  AxiosResponse<{ total: number }>
> => {
  return axiosInstance.post("/getActiveUsers");
};

// ✅ Data Interface
export interface CropCategoryData {
  Crop_Stages_ID?: number;
  Crop_Category_Name: string;
  Is_Active?: number;
  Add_By_User?: string;
  Update_By_User?: string;
}

// ✅ Response type for list API
export interface CropCategoryListResponse {
  data: CropCategoryData[];
  totalRecords: number;
  totalPages: number;
}

// ✅ Response type for list API
export interface CropCategoryListResponse {
  data: CropCategoryData[];
  totalRecords: number;
  totalPages: number;
}

// ✅ Insert Crop Category with Image
// ✅ Common.tsx
export const insertCropCategoryMaster = (data: any) => {
  return axiosInstance.post("/insertCropCategoryMaster", data, {
    headers: { "Content-Type": "application/json" },
  });
};

export const updateCropCategoryMaster = (data: any) => {
  return axiosInstance.post("/updateCropCategoryMaster", data, {
    headers: { "Content-Type": "application/json" },
  });
};

// ✅ Fetch Crop Categories (with pagination + search)
export const fetchCropCategories = (
  page: number,
  limit: number,
  search: string
): Promise<AxiosResponse<CropCategoryListResponse>> => {
  return axiosInstance.post("/getCropCategoryMasters", {
    page,
    limit,
    search,
  });
};

// ✅ Toggle Active/Inactive
export const toggleCropCategoryStatus = (
  Crop_Stages_ID: number,
  Is_Active: number,
  Update_By_User: string
): Promise<AxiosResponse<any>> => {
  return axiosInstance.post("/activeInactiveCropCategoryMaster", {
    Crop_Stages_ID,
    Is_Active,
    Update_By_User,
  });
};

// ========================
// POP Master Data Interface
// ========================
export interface PopMasterData {
  id?: number; // Document ID
  title: string;
  description: string;
  crop_id: number;
  category_id?: number;
  images?: File[];
  videos?: File[];
  is_active?: number;
  created_by?: string;
  updated_by?: string;
}

// ========================
// POP List API Response
// ========================
export interface PopMasterListResponse {
  data: PopMasterData[];
  totalRecords: number;
  totalPages: number;
}

// ========================
// 1. Insert POP Document ✅
// ========================
export const insertPopDocument = (
  data: PopMasterData
): Promise<AxiosResponse<any>> => {
  const formData = new FormData();

  // Append basic fields
  Object.keys(data).forEach((key) => {
    if (
      key !== "images" &&
      key !== "videos" &&
      data[key as keyof PopMasterData] !== undefined
    ) {
      formData.append(key, data[key as keyof PopMasterData] as string);
    }
  });

  // Append images (max 2)
  if (data.images && data.images.length > 0) {
    data.images.forEach((file) => {
      formData.append("images", file);
    });
  }

  // Append videos (max 2)
  if (data.videos && data.videos.length > 0) {
    data.videos.forEach((file) => {
      formData.append("videos", file);
    });
  }

  return axiosInstance.post("/insertPopDocument", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// ========================
// 3. Get POP Document By ID ✅
// ========================
export const getPopDocumentById = (id: number): Promise<AxiosResponse<any>> => {
  return axiosInstance.post(`/getPopDocumentById/${id}`);
};

// ========================
// 4. Update POP Document ✅
// ========================
export const updatePopDocument = (
  id: number,
  data: PopMasterData
): Promise<AxiosResponse<any>> => {
  const formData = new FormData();

  Object.keys(data).forEach((key) => {
    if (
      key !== "images" &&
      key !== "videos" &&
      data[key as keyof PopMasterData] !== undefined
    ) {
      formData.append(key, data[key as keyof PopMasterData] as string);
    }
  });

  if (data.images && data.images.length > 0) {
    data.images.forEach((file) => {
      formData.append("images", file);
    });
  }

  if (data.videos && data.videos.length > 0) {
    data.videos.forEach((file) => {
      formData.append("videos", file);
    });
  }

  return axiosInstance.post(`/updatePopDocument/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// ========================
// 5. Toggle POP Document Status ✅
// ========================
// ✅ Toggle POP status
export const togglePopMasterStatus = (
  id: number,
  Is_Active: number
): Promise<AxiosResponse<any>> => {
  return axiosInstance.post(`/activeInactivePopDocumentStatus`, {
    id,
    Is_Active,
  });
};

// Insert Message API
export const InsertMasterMessage = async (data = {}) => {
  return axiosInstance.post("/insertMasterMessage", data);
};

// Update Message API
export const UpdateMasterMessage = async (data = {}) => {
  return axiosInstance.post("/updateMasterMessage", data);
};

// 🔹 Get All Active Master Messages
export const GetAllActiveMasterMessage = async () => {
  return axiosInstance.post("/getAllActiveMasterMessage");
};

// 🔹 Get All Active Users
export const GetAllActiveUsers = async () => {
  return axiosInstance.post("/getAllActiveUsers");
};

// 🔹 Send Message To Users
export const SendMessageToUsers = async (data = {}) => {
  return axiosInstance.post("/sendMessageToUsers", data);
};

// 🔹 Insert POP Document
export const InsertPopDocument = async (data = {}) => {
  return axiosInstance.post("/insertPopDocument", data);
};

// 🔹 Update POP Document
export const UpdatePopDocument = async (data = {}) => {
  return axiosInstance.post("/updatePopDocument", data);
};

// 🔹 Get All Addop Questions (with pagination + search)
export const GetAllAddopQuestions = async (data = {}) => {
  return axiosInstance.post("/getAllAddopQuestions", data);
};

// 🔹 Toggle Question Active / Inactive
export const ToggleAddopQuestionStatus = async (data = {}) => {
  return axiosInstance.post(
    "/toggleAddopQuestionIsActivestatusInAddopMaster",
    data
  );
};

// 🔹 Delete Question
export const DeleteAddopQuestionById = async (data = {}) => {
  return axiosInstance.post("/deleteAddopMasterQuestonById", data);
};

// 🔹 Get Addop Question for Answer
export const GetAddopQuestionForAnswer = async (data = {}) => {
  return axiosInstance.post("/getAddopQuestionForAnswer", data);
};

// Get Master Messages (with pagination + search)
export const GetMasterMessages = async (data = {}) => {
  return axiosInstance.post("/getMasterMessages", data);
};

// Toggle Active/Inactive Status
export const ToggleMasterMessageStatus = async (data = {}) => {
  return axiosInstance.post("/activeInactiveMasterMessage", data);
};

export const GetUserMessages = async (data = {}) => {
  return axiosInstance.post("/getUserMessages", data);
};

export const UpdateMessageReadStatus = async (data = {}) => {
  return axiosInstance.post("/messageReadStaus", data);
};

export const GetMessageUnreadCount = async (data = {}) => {
  return axiosInstance.post("/messageUnreadCount", data);
};

export const GetApprovedQuestionAnswers = async (data = {}) => {
  return axiosInstance.post("/getQuestionAnswersMaster", {
    ...data,
    Is_Addop: 1,
  });
};

// export const GetAllPopDocuments = async (data = {}) => {
//   return axiosInstance.post("/getAllPopDocuments", data);
// };

export const fetchPopMasters = async (data = {}) => {
  return axiosInstance.post("/getAllPopDocuments", data);
};

// ✅ Get user address by userId
export const GetUserAddressByUserID = async (data = {}) => {
  return axiosInstance.post("/getUserAddressByUserID", data);
};

// ✅ Insert user address
export const InsertUserAddress = async (data = {}) => {
  return axiosInstance.post("/insertUserAddress", data);
};

// ✅ Update user address
export const UpdateUserAddress = async (data = {}) => {
  return axiosInstance.post("/updateUserAddress", data);
};

// ✅ Fetch unread messages count
export const fetchUnreadMessagesCount = async (data = {}) => {
  return axiosInstance.post("/messageUnreadCount", data);
};

// ✅ Get FAQs for search query
export const getQuestionAnswersMaster = async (data = {}) => {
  return axiosInstance.post("/getQuestionAnswersMaster", data);
};

// ✅ Insert unanswered FAQ
export const insertAddopMaster = async (data = {}) => {
  return axiosInstance.post("/insertAddopMaster", data);
};

// ✅ Get Dropdown Data
export const getDropdownData = async () => {
  return axiosInstance.post("/dropdown-data");
};

// ✅ Fetch Crop Production Records
export const getCropProductionRecords = async (
  data = { page: 1, limit: 100, search: "" }
) => {
  return axiosInstance.post("/getCropProductionRecords", data);
};

// ✅ Insert Seasonal Crop
export const insertSeasonalCrop = async (data = {}) => {
  return axiosInstance.post("/insertSeasonalCrop", data);
};

// 🔹 Update Seasonal Crop
export const updateSeasonalCrop = async (data: any) => {
  return axiosInstance.post("/updateSeasonalCrop", data);
};

// 🔹 Toggle Active/Inactive Seasonal Crop
export const activeInactiveSeasonalCrop = async (data: any) => {
  return axiosInstance.post("/activeInactiveSeasonalCrop", data);
};

// 🔹 Fetch Estimations (with pagination or by ID)
export const getEstimations = (data: any) => {
  return axiosInstance.post("/getEstimationdata", data);
};

// 🔹 Save New Estimation
export const createEstimation = (data: any) => {
  return axiosInstance.post("/insertestimation", data);
};

// 🔹 Update Estimation
export const updateEstimation = (data: any) => {
  return axiosInstance.post("/updateEstimation", data);
};

// 🔹 Toggle Active/Inactive Estimation
export const toggleEstimation = (data: any) => {
  return axiosInstance.post("/activeInactiveEstimation", data);
};

// 🔹 Request to Add New Variety
export const insertVarietyRequest = (data: any) => {
  return axiosInstance.post("/insertVarietyRequest", data);
};

// 🔹 Get Year-Season Descriptions
export const getYearSeasonDescriptions = () => {
  return axiosInstance.post("/getYearSeasonDescriptions");
};

// export const userLogin = async (data = {}) => {
//   return axiosInstance.post("/userLogin", data);
// };

// ✅ Upload Crop Category Image
export const uploadCropCategoryImage = async (formData: FormData) => {
  return axiosInstance.post("/uploadCropCategoryImage", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// ✅ Upload Crop Image (used for individual crop image upload)
export const uploadCropImage = async (formData: FormData) => {
  return axiosInstance.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// ✅ Fetch POP Documents (paginated)
export const fetchPopDocuments = async (data = {}) => {
  return axiosInstance.post("/getAllPopDocuments", data);
};

// 🔹 User Login API
export const UserLogin = async (data = {}) => {
  return axiosInstance.post("/userLogin", data);
};

export const PinLoginFlag = async (data = {}) => {
  return axiosInstance.post("/FunctionalitySettingMaster-pinLoginFlag", data);
};

// 🔹 Did You Mean API
export const didYouMean = async (data = {}) => {
  return axiosInstance.post("/FunctionalitySettingMaster-DidYouMean", data);
};

// 🔹 Local Dialect Input API

//Universal Search
export const getUniversalSearch = async (payload: {
  page?: number;
  limit?: number;
  search?: string;
  Crop_list_ID?: number;
  Crop_QuestionCategory_ID?: number;
  Pop_ID?: number;
  Is_Addop?: number;
  Is_Active?: number;
  startDate?: string;
  endDate?: string;
}) => {
  return await axiosInstance.post("getUniversalSearch", payload);
};

interface AddressFilters {
  User_ID?: number;
  Village_City?: string;
  PinCode?: number;
}

export const fetchUserAddressesWithUser = (
  page: number,
  limit: number,
  search: string = "",
  filters: AddressFilters = {}
) => {
  return axiosInstance.post("/users-with-addresses", {
    page,
    limit,
    search,
    ...filters, // optional filters like User_ID, Village_City, PinCode
  });
};

// ✅ Fetch Farmers Crops by Season
export const getFarmersCrops = async (data: { Year_Season_ID: string }) => {
  return axiosInstance.post("/get-farmers-crops", data);
};

// ✅ Fetch Seasonal Crop by Year & Month
export const getSeasonalCropAll = async (data: {
  Year: string;
  Month_ID: string;
}) => {
  return axiosInstance.post("/Seasonal-Crop-All", data);
};

export const getFarmerLandDropdownData = async (data = {}) => {
  return axiosInstance.post("/getFarmerLandDropdownData", data);
};

export const insertFarmerLandInformation = async (data = {}) => {
  return axiosInstance.post("/insertFarmerLandInformation", data);
};

export const updateFarmerLandInformation = async (data = {}) => {
  return axiosInstance.post("/updateFarmerLandInformation", data);
};

export const getAllFarmerLandInformation = async (data = {}) => {
  return axiosInstance.post("/getAllFarmerLandInformation", data);
};

export const ActiveInactiveFarmerLandInformation = async (data = {}) => {
  return axiosInstance.post("/ActiveInactiveFarmerLandInformation", data);
};

// ✅ Fetch All Farmers + Their Land Details (Grouped by User)
export const getAllFarmersAndUsersLandDetails = async (data: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: number; // optional filter (1=active, 0=inactive)
}) => {
  return axiosInstance.post("/getAllFarmersAndUsersLandDetails", data);
};
