import { BrowserRouter as Router, Routes, Route } from "react-router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import NotFound from "./pages/OtherPage/NotFound";
import CropListTable from "./pages/Tables/CropListTable";
import CropListElement from "./pages/Forms/CropListElement";
import CropListForm from "./components/form/form-elements/CropListForm";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import CropQuestionCategoryF from "./pages/Forms/CropQuestionCategoryF";
import CropQuestionCategoryT from "./pages/Tables/CropQuestionCategoryT";
import CropFAQMasterElement from "./pages/Forms/CropFAQMasterElement";
import UserElement from "./pages/Forms/UserElement";
import CropFAQTable from "./pages/Tables/CropFAQTable";
import UserTable from "./pages/Tables/UserTable";
import CropQAMasterForm from "./components/form/form-elements/CropFAQMasterForm";
import UserMasterForm from "./components/form/form-elements/UserForm";
import PrivateRoute from "./components/ProtectedRoute.js";
import AdminLogin from "./components/LoginPage/AdminLogin";
import CropStagesMasterF from "./pages/Forms/CropStagesMasterF";
import CropStagesT from "./pages/Tables/CropStagesT";
import MessageElement from "./pages/Forms/MessageElement";
import MessageTable from "./pages/Tables/MessageTable.js";
import MessageForm from "./components/form/form-elements/MessageForm";
import MessageSendElements from "./pages/Forms/MessageSendElements";
import UserLogin from "./components/LoginPage/UserLogin.js";
import HomePage from "./pages/UserPages/HomePage.js";
import SelectCropPage from "./pages/UserPages/SelectCropPage.js";
import SelectQuestionCategory from "./pages/UserPages/SelectQuestionCategoryPage.js";
import CropFAQPage from "./pages/UserPages/CropFAQPage.js";
import UserMessages from "./pages/UserPages/message/UserMessage.js";
import FarmerDetails from "./pages/UserPages/FarmerActivity/FarmerDetails";
import { UserAddressInfo } from "./pages/UserPages/FarmerActivity/UserAddressInfo.js";
import EstimationForm from "./pages/UserPages/FarmerActivity/Estimation.js";
import YearSeasonForm from "./pages/UserPages/FarmerActivity/YearSeasonForm.js";
import SeasonalCrop from "./pages/UserPages/FarmerActivity/SeasonalCrop";
import PopMasterElement from "./pages/Forms/PopMasterElement.js";
import PopMasterTable from "./pages/Tables/PopMasterTable.js";
import PopMasterForm from "./components/form/form-elements/PopMasterForm.js";
import AddopMasterTable from "./pages/Tables/AddopMasterTable.js";
import PackageOfPractices from "./pages/UserPages/PackageOfPractices.js";
import NewQuestionAnswerAddOp from "./pages/UserPages/NewQuestionAnswerAddOp.js";
import YearSeasonHarvesting from "./pages/UserPages/FarmerActivity/YearSeasonHarvesting.js";
import HarvestingAndActualProduction from "./pages/UserPages/FarmerActivity/HarvestingAndActualProduction.js";
import PrivateRouteUser from "./components/LoginPage/PrivateRouteUser.js";
import UniversalSearchPage from "./pages/UserPages/UniversalSearchPages.js";
import SeasonalCropTable from "./pages/UserPages/FarmerActivity/SeasonalCropTable.js";
import FarmerEstimationReview from "./components/form/form-elements/FarmerEstimationReview.js";
import EstimationFarmerDataReview from "./components/tables/BasicTables/EstimationFarmerDataReview.js";
import UserAddressReview from "./components/tables/BasicTables/UserAddressReview.js";
import SeasonCropReiview from "./components/form/form-elements/SeasonCropReiview.js";
import SeasonCropDataReview from "./components/tables/BasicTables/SeasonCropDataReview.js";
import FarmerLandReview from "./components/tables/BasicTables/FarmerLandReview.js";
import FarmerLandForm from "./components/form/form-elements/FarmerLandInfoForm.js";
import HarvestingSeasonSelect from "./components/tables/BasicTables/HarvestingSeasonSelect.js";
import HarvestingSeasonSelectforCrop from "./components/form/form-elements/HarvestingSeasonSelectforCrop.js";

//import ProtectedRouteGaurd from "./components/LoginPage/RouteGaurd.js";

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        {/* ToastContainer should be at the very bottom */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          style={{ zIndex: 9999999 }} // ⬅ Higher than your header's z-index
        />
        <Routes>
          {/* Public Route */}

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/"
            element={
              <>
                {/* HomePage हमेशा render होगा */}
                <HomePage />

                {/* ऊपर Overlay में Login Modal */}
                <UserLogin />
              </>
            }
          />
          {/* 🔓 FAQ Flow Pages (Public) */}

          <Route element={<PrivateRouteUser />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/crop" element={<SelectCropPage />} />
            <Route
              path="/crop/crop-category/:cropId"
              element={<SelectQuestionCategory />}
            />
            <Route
              path="/crop/crop-category/crop-faq/:cropId/:categoryId"
              element={<CropFAQPage />}
            />
            <Route path="/crop/search" element={<UniversalSearchPage />} />

            <Route path="/message/:userId" element={<UserMessages />} />
            <Route path="/farmer/:id" element={<FarmerDetails />} />
            <Route path="/farmer" element={<UserAddressInfo />} />
            <Route path="/estimation" element={<EstimationForm />} />
            <Route path="/yearseason" element={<YearSeasonForm />} />

            <Route path="/seasonalcrop" element={<SeasonalCrop />} />
            <Route path="/seasonalcrop-table" element={<SeasonalCropTable />} />
            <Route path="/crop-practices" element={<PackageOfPractices />} />
            <Route
              path="/crop/new-question-answer-faq"
              element={<NewQuestionAnswerAddOp />}
            />
            <Route path="/estimation/:mode/:id?" element={<EstimationForm />} />
            <Route
              path="/edit-actuals"
              element={<HarvestingAndActualProduction />}
            />
            <Route
              path="/farmer/land-information"
              element={<FarmerLandForm />}
            />
            <Route
              path="/farmer/land-information/edit/:Land_ID"
              element={<FarmerLandForm />}
            />
            <Route
              path="/farmer/land-information/copy/:Land_ID"
              element={<FarmerLandForm />}
            />
            <Route
              path="/Year-season-Actual"
              element={<YearSeasonHarvesting />}
            />
            <Route path="/seasonalcrop/:mode/:id" element={<SeasonalCrop />} />
            <Route path="/seasonalcrop/:mode/:id" element={<SeasonalCrop />} />
          </Route>
          {/* Private Routes */}
          <Route element={<PrivateRoute />}>
            <Route element={<AppLayout />}>
              <Route index path="/admin/dashboard" element={<Home />} />
              <Route
                path="/admin/crop-master-form"
                element={<CropListElement />}
              />
              <Route
                path="/admin/crop-master-table"
                element={<CropListTable />}
              />
              <Route
                path="/admin/crop-master-form/0/:id"
                element={<CropListForm />}
              />
              <Route path="/admin/message/0/:id" element={<MessageForm />} />;
              <Route
                path="/admin/Stages-Assignment-form"
                element={<CropStagesMasterF />}
              />
              <Route
                path="/admin/Stages-Assignment-Table"
                element={<CropStagesT />}
              />
              <Route
                path="/admin/Stages-Assignment-form/0/:id"
                element={<CropStagesMasterF />}
              />
              <Route
                path="/admin/crop-question-category-form"
                element={<CropQuestionCategoryF />}
              />
              <Route
                path="/admin/crop-question-category-table"
                element={<CropQuestionCategoryT />}
              />
              <Route
                path="/admin/crop-question-category-form/0/:id"
                element={<CropQuestionCategoryF />}
              />
              <Route
                path="/admin/form-FAQ"
                element={<CropFAQMasterElement />}
              />
              <Route path="/admin/form-User" element={<UserElement />} />
              <Route path="/admin/FAQ-tables" element={<CropFAQTable />} />
              <Route path="/admin/User-tables" element={<UserTable />} />
              <Route
                path="/admin/crop-FAQ/0/:id"
                element={<CropQAMasterForm />}
              />
              <Route
                path="/admin/user-form/0/:id"
                element={<UserMasterForm />}
              />
              <Route path="admin/message" element={<MessageElement />} />
              <Route path="admin/message/list" element={<MessageTable />} />
              <Route
                path="admin/message/send"
                element={<MessageSendElements />}
              />
              <Route
                path="/admin/pop-master-form"
                element={<PopMasterElement />}
              />
              <Route
                path="/admin/pop-master-table"
                element={<PopMasterTable />}
              />
              <Route
                path="/admin/pop-master-form/0/:id"
                element={<PopMasterForm />}
              />
              <Route
                path="/admin/Addop-master-list"
                element={<AddopMasterTable />}
              />
              <Route
                path="/admin/crop-season-select"
                element={<FarmerEstimationReview />}
              />
              <Route
                path="/admin/All-Farmer-Data"
                element={<EstimationFarmerDataReview />}
              />
              <Route
                path="/admin/All-user-Address"
                element={<UserAddressReview />}
              />
              <Route
                path="/admin/season-select"
                element={<SeasonCropReiview />}
              />
              <Route
                path="/admin/Seasonal-Crop"
                element={<SeasonCropDataReview />}
              />
              <Route
                path="/admin/farmers-Land-list"
                element={<FarmerLandReview />}
              />
              <Route
                path="/admin/Harvesting-season-select"
                element={<HarvestingSeasonSelectforCrop />}
              />
              <Route
                path="/admin/Harvesting-data"
                element={<HarvestingSeasonSelect />}
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
