import { useFormik, FormikErrors } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";
import Label from "../../../components/form/Label";
import { HiOutlinePencil, HiOutlineClipboardDocument } from "react-icons/hi2";
import Input from "../../../components/form/input/InputField";
import {
  getFarmerLandDropdownData,
  insertFarmerLandInformation,
  fetchUnreadMessagesCount,
  updateFarmerLandInformation,
  getAllFarmerLandInformation,
  ActiveInactiveFarmerLandInformation,
} from "../../../services/Common";
import Select from "react-select";
import { useMemo } from "react";
// ================= Types =================
interface UserInfo {
  User_ID: number;
  User_Name: string;
}

interface AreaUnit {
  Area_Unit_ID: number;
  Area_Name: string;
}

interface FarmerLandInformations {
  Land_ID: number;
  User_ID: number;
  Land_Name: string;
  Land_Area: number;
  Area_Unit_ID: number;
  Latitude?: number | null;
  Longitude?: number | null;
  Is_Active?: boolean | number;
  users?: UserInfo;
  area_unit?: AreaUnit;
}

// ================= Table Component =================
interface FarmerLandInformationTableProps {
  setIsModalOpen: (value: boolean) => void;
  areaUnits: { Area_Unit_ID: number; Area_Name: string }[];
}

const FarmerLandInformationTable: React.FC<FarmerLandInformationTableProps> = ({
  setIsModalOpen,
  areaUnits,
}) => {
  const navigate = useNavigate();
  const [estimations, setEstimations] = useState<FarmerLandInformations[]>([]);
  console.log("estimations>", estimations);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const parsedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const rowsPerPage = 10;

  const handleEdit = (est: FarmerLandInformations) => {
    setIsModalOpen(false);
    navigate(`/farmer/land-information/edit/${est.Land_ID}`, {
      state: { mode: "edit", data: est }, // send the record to the form
    });
  };

  const handleCopy = (est: FarmerLandInformations) => {
    setIsModalOpen(false);
    navigate(`/farmer/land-information/copy/${est.Land_ID}`, {
      state: { mode: "copy", data: est }, // send the record to the form
    });
  };

  const fetchEstimations = async (pageNumber = 1) => {
    try {
      setLoading(true);
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      console.log("Area Units available:", areaUnits); // Debug log

      const res = await getAllFarmerLandInformation({
        page: pageNumber,
        limit: rowsPerPage,
        User_ID: user?.User_ID,
      });

      if (res.data.status === 200) {
        setEstimations(res.data.data); // set the data
        setTotalPages(res.data.totalPages || 1); // total pages
        setTotalRecords(res.data.total || 0); // total records
      } else {
        console.error("API error:", res.data.message);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstimations(page);
  }, [page]);

  const toggleStatus = async (id: number, currentStatus: boolean | number) => {
    const isCurrentlyActive = Boolean(currentStatus);
    const actionText = isCurrentlyActive ? "InActive" : "Active";

    const result = await Swal.fire({
      title: "क्या आप सुनिश्चित हैं (Are you sure)?",
      text: `क्या आप वाकई इस खेत की जानकारी को ${actionText} करना चाहते हैं?Are you sure you want to ${actionText} this Farmer Land Details?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: isCurrentlyActive ? "#d33" : "#157347",
      cancelButtonColor: "#6c757d",
      confirmButtonText: `हाँ (Yes), ${actionText}`,
      cancelButtonText: "नहीं (No)",
    });

    if (!result.isConfirmed) return;

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const res = await ActiveInactiveFarmerLandInformation({
        Land_ID: id,
        Is_Active: isCurrentlyActive ? 0 : 1,
        Update_By_User: user?.User_Name,
      });

      if (res.data.success) {
        Swal.fire(
          "सफलता (Success)",
          "खेत की जानकारी को सफलतापूर्वक अपडेट की गई है। ( Farmer Land Detailsz status has been successfully updated.)",
          "success"
        );
      }
    } catch {
      Swal.fire("Error", "Failed to toggle status", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-xl shadow-lg max-w-6xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">सभी रिकॉर्ड (All Records)</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-sm border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 border">किसान (Farmer)</th>
              <th className="px-3 py-2 border">भूमि का नाम (Land Name)</th>
              <th className="px-3 py-2 border">क्षेत्रफल (Area)</th>
              <th className="px-3 py-2 border">
                इकाई - क्षेत्रफल (Unit - Area)
              </th>
              <th className="px-3 py-2 border">अक्षांश (Latitude)</th>
              <th className="px-3 py-2 border">देशांतर (Longitude)</th>
              <th className="px-3 py-2 border">Status</th>
              <th className="px-3 py-2 border">Action</th>
            </tr>
          </thead>

          <tbody>
            {estimations.map((est) => (
              <tr key={est.Land_ID} className="border">
                {/* Show logged-in user's name */}
                <td className="px-3 py-1 border">
                  {parsedUser?.User_Name || "-"}
                </td>

                {/* Land Name */}
                <td className="px-3 py-1 border">{est.Land_Name}</td>

                {/* Land Area */}
                <td className="px-3 py-1 border">{est.Land_Area}</td>

                {/* Area Unit: use area_unit from API */}
                <td className="px-3 py-1 border">
                  {areaUnits.find(
                    (unit: { Area_Unit_ID: number; Area_Name: string }) =>
                      unit.Area_Unit_ID === est.Area_Unit_ID
                  )?.Area_Name || "-"}
                </td>

                {/* Latitude */}
                <td className="px-3 py-1 border">{est.Latitude ?? "-"}</td>

                {/* Longitude */}
                <td className="px-3 py-1 border">{est.Longitude ?? "-"}</td>

                {/* Status */}
                <td className="px-3 py-1 border">
                  <button
                    onClick={() =>
                      toggleStatus(est.Land_ID, est.Is_Active || 0)
                    }
                    className={`min-w-[90px] px-2 py-1 rounded text-white text-xs ${
                      est.Is_Active
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {est.Is_Active ? "Active" : "Inactive"}
                  </button>
                </td>

                {/* Actions */}
                <td className="px-3 py-1">
                  <div className="flex gap-2">
                    <HiOutlineClipboardDocument
                      className="cursor-pointer text-yellow-500"
                      size={18}
                      onClick={() => handleCopy(est)}
                    />
                    <HiOutlinePencil
                      className="cursor-pointer text-blue-600"
                      size={18}
                      onClick={() => handleEdit(est)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 px-2">
          <div className="text-sm text-gray-600">
            Showing {(page - 1) * rowsPerPage + 1}–
            {Math.min(page * rowsPerPage, totalRecords)} of {totalRecords}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="px-4 py-2 border rounded-lg disabled:opacity-50"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                onClick={() => setPage(pg)}
                className={`px-3 py-2 border rounded-lg ${
                  pg === page ? "bg-blue-600 text-white" : ""
                }`}
              >
                {pg}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="px-4 py-2 border rounded-lg disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= Validation Schema =================
const validationSchema = Yup.object().shape({
  Land_Name: Yup.string().required("Land Name is required"),
  Land_Area: Yup.number()
    .required("Land Area is required")
    .positive("Area must be positive"),
  Area_Unit_ID: Yup.number().required("Area Unit is required"),
  Latitude: Yup.number().nullable(),
  Longitude: Yup.number().nullable(),
  Add_By_User: Yup.string().required(),
});

// ================= Main Component =================
export default function FarmerLandForm() {
  const savedUser = localStorage.getItem("user");
  const parsedUser = savedUser ? JSON.parse(savedUser) : null;
  const navigate = useNavigate();
  const location = useLocation();

  // State variables
  const [isModalOpen, setIsModalOpen] = useState(false);
  const editData = location.state?.data;
  const [dropdowns, setDropdowns] = useState({
    areaUnits: [] as { Area_Unit_ID: number; Area_Name: string }[],
  });
  const [unreadCount, setUnreadCount] = useState(0);

  // Get farmer name from parsedUser
  const farmerName = parsedUser?.User_Name || "Unknown User";

  const inputClasses =
    "mt-1 w-full border border-black rounded p-2 focus:outline-none focus:ring-0 focus:border-black";

  const formik = useFormik({
    initialValues: {
      Land_Name: editData?.Land_Name || "",
      Land_Area: editData?.Land_Area || "",
      Area_Unit_ID: editData?.Area_Unit_ID || "",
      Latitude: editData?.Latitude || "",
      Longitude: editData?.Longitude || "",
      Add_By_User: parsedUser?.User_Name || "",
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!parsedUser?.User_ID) {
          Swal.fire({
            icon: "error",
            title: "Error ❌",
            text: "Farmer information not found in localStorage",
          });
          return;
        }

        const finalValues = {
          ...values,
          User_ID: parsedUser.User_ID,
          Add_By_User: parsedUser.User_Name || "System",
        };

        let message = "";

        if (location.state?.mode === "edit" && editData?.Land_ID) {
          await updateFarmerLandInformation({
            ...finalValues,
            Land_ID: editData.Land_ID,
          });
          message =
            "खेत की जानकारी सफलतापूर्वक अपडेट की गई।(Farmer Land information updated successfully.)";
        } else if (location.state?.mode === "copy") {
          // Copy mode में भी insert करेंगे
          await insertFarmerLandInformation(finalValues);
          message =
            "खेत की जानकारी सफलतापूर्वक कॉपी की गई।(Farmer Land information copied successfully.)";
        } else {
          await insertFarmerLandInformation(finalValues);
          message =
            "खेत की जानकारी सफलतापूर्वक जोड़ी गई।(Farmer Land information created successfully.)";
        }

        resetForm();

        // ✅ Show success popup and navigate after OK
        Swal.fire({
          icon: "success",
          title: "सफलता (Success)",
          text: message,
        }).then(() => {
          navigate("/home"); // Navigate only after user clicks OK
        });
      } catch (err) {
        console.error("Save error:", err);
        Swal.fire({
          icon: "warning",
          title: "Error",
          text: "Failed to save farmer land information",
        });
      }
    },
  });

  // Fetch unread messages
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        if (!parsedUser?.User_ID) return;

        const response = await fetchUnreadMessagesCount({
          User_ID: parsedUser.User_ID,
        });
        if (response.data?.status === 200) {
          setUnreadCount(Number(response.data.data) || 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread messages:", error);
      }
    };

    if (parsedUser?.User_ID) {
      fetchUnreadCount();
    }
  }, [parsedUser?.User_ID]);

  // Fetch Area Unit Dropdown
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getFarmerLandDropdownData();
        if (res.data?.success) {
          console.log("Area Units Data:", res.data.data); // Debug log
          setDropdowns({ areaUnits: res.data.data.areaUnits || [] });
        }
      } catch (err) {
        console.error("Failed to load dropdowns", err);
      }
    };
    fetchData();
  }, []);

  // Auto get location (only if adding new land)
  useEffect(() => {
    if (!editData && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          formik.setFieldValue("Latitude", position.coords.latitude);
          formik.setFieldValue("Longitude", position.coords.longitude);
        },
        (error) => console.warn("Location permission denied", error),
        { enableHighAccuracy: true }
      );
    }
  }, [editData, formik]);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden"; // disable background scroll
    } else {
      document.body.style.overflow = "auto"; // enable scroll again
    }

    // Cleanup when component unmounts
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen]);

  // Area Unit Options
  const areaUnitOptions = useMemo(() => {
    console.log("Creating area unit options from:", dropdowns.areaUnits); // Debug log
    return dropdowns.areaUnits.map((unit) => ({
      value: unit.Area_Unit_ID,
      label: unit.Area_Name,
    }));
  }, [dropdowns.areaUnits]);

  // Selected Area Unit
  const selectedAreaUnit = useMemo(() => {
    if (!formik.values.Area_Unit_ID) return null;
    const found = dropdowns.areaUnits.find(
      (unit) => unit.Area_Unit_ID === formik.values.Area_Unit_ID
    );
    return found ? { value: found.Area_Unit_ID, label: found.Area_Name } : null;
  }, [formik.values.Area_Unit_ID, dropdowns.areaUnits]);

  return (
    <div className="min-h-screen flex flex-col bg-[#E4F5D5] relative">
      {/* Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5] mb-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={parsedUser?.User_ID} unreadCount={unreadCount} />
        </div>
      </div>

      {/* Main */}
      <div className="flex justify-center items-center flex-1 px-4">
        <div className="w-full max-w-5xl bg-white/95 rounded-2xl shadow-xl p-8">
          {/* Breadcrumb */}
          <div>
            <div className="flex justify-between items-center">
              <nav className="text-xl font-medium">
                <a
                  href="/home"
                  className="text-green-700 hover:underline text-2xl"
                >
                  Home
                </a>
                <span className="text-gray-500 text-2xl"> / Farm Details</span>
              </nav>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-2 bg-yellow-600 text-white rounded-lg text-lg font-bold hover:bg-yellow-700"
              >
                View Crops
              </button>
            </div>

            <h2 className="text-xl font-bold text-green-800 mb-6 mt-5">
              खेत का विवरण (Farmer Land Details)
            </h2>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-7">
            {/* Farmer Name */}
            <div className="p-5 bg-white rounded-md border border-green-200 shadow-sm">
              <Label className="block font-semibold text-green-800 text-lg tracking-wide">
                किसान (Farmer)
              </Label>
              <Input
                value={farmerName}
                disabled
                className="mt-2 w-full border border-black rounded-md p-3 text-lg text-gray-900 bg-gray-100 opacity-100 cursor-not-allowed focus:outline-none focus:ring-0"
              />
            </div>

            {/* Land Name */}
            <div className="p-5 bg-white rounded-md border border-green-200 shadow-sm">
              <Label
                htmlFor="Land_Name"
                className="block font-semibold text-green-800 text-lg tracking-wide"
              >
                भूमि का नाम (Land Name) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="Land_Name"
                name="Land_Name"
                value={formik.values.Land_Name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="उदा. खेत नंबर 1"
                className={inputClasses}
              />
              {formik.touched.Land_Name && formik.errors.Land_Name && (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.Land_Name.toString()}
                </p>
              )}
            </div>

            {/* Land Area */}
            <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
              <Label
                htmlFor="Land_Area"
                className="font-semibold text-green-800 text-lg"
              >
                क्षेत्रफल (Area) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="Land_Area"
                name="Land_Area"
                type="number"
                step="0.01"
                value={formik.values.Land_Area}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="उदा. 5.5"
                className="mt-1 w-full rounded p-2 border border-black text-black 
    focus:border-black focus-visible:ring-0 focus-visible:outline-none
    [appearance:textfield] 
    [&::-webkit-outer-spin-button]:appearance-none 
    [&::-webkit-inner-spin-button]:appearance-none"
                onWheel={(e) => e.currentTarget.blur()}
              />

              {formik.touched.Land_Area && formik.errors.Land_Area && (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.Land_Area.toString()}
                </p>
              )}
            </div>

            {/* Area Unit */}

            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                इकाई - क्षेत्रफल (Unit - Area){" "}
                <span className="text-red-500">*</span>
              </label>

              <Select
                name="Area_Unit_ID"
                options={areaUnitOptions}
                value={selectedAreaUnit}
                onChange={(selected: any) => {
                  console.log("Selected Area Unit:", selected); // Debug log
                  formik.setFieldValue("Area_Unit_ID", selected?.value ?? "");
                }}
                onBlur={formik.handleBlur}
                placeholder="इकाई चुनें (Select Unit)"
                className="mt-1 text-lg"
                classNamePrefix="react-select"
                isClearable
                isLoading={dropdowns.areaUnits.length === 0}
                styles={{
                  control: (provided) => ({
                    ...provided,
                    minHeight: "3rem",
                    borderColor: "#d1d5db",
                    boxShadow: "none",
                    "&:hover": {
                      borderColor: "#9ca3af",
                    },
                  }),
                  singleValue: (provided) => ({
                    ...provided,
                    color: "#111827",
                  }),
                  menu: (provided) => ({
                    ...provided,
                    zIndex: 9999,
                  }),
                  option: (provided) => ({
                    ...provided,
                    fontSize: "1rem",
                    padding: "8px 12px",
                  }),
                }}
              />

              {formik.touched.Area_Unit_ID && formik.errors.Area_Unit_ID && (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.Area_Unit_ID?.toString()}
                </p>
              )}
            </div>
            {/* Latitude */}
            <div className="p-5 bg-white rounded-md border border-green-200 shadow-sm">
              <Label
                htmlFor="Latitude"
                className="block font-semibold text-green-800 text-lg tracking-wide"
              >
                अक्षांश (Latitude)
              </Label>
              <Input
                id="Latitude"
                name="Latitude"
                type="number"
                step="any"
                value={formik.values.Latitude}
                onChange={formik.handleChange}
                placeholder="27.123456"
                className={`${inputClasses} no-spinner [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-moz-inner-spin-button]:hidden [&::-moz-outer-spin-button]:hidden [&::-moz-appearance]:textfield`}
                onWheel={(e) => e.currentTarget.blur()}
              />
            </div>

            {/* Longitude */}
            <div className="p-5 bg-white rounded-md border border-green-200 shadow-sm">
              <Label
                htmlFor="Longitude"
                className="block font-semibold text-green-800 text-lg tracking-wide"
              >
                देशांतर (Longitude)
              </Label>
              <Input
                id="Longitude"
                name="Longitude"
                type="number"
                step="any"
                value={formik.values.Longitude}
                onChange={formik.handleChange}
                placeholder="77.123456"
                className={`${inputClasses} no-spinner [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-moz-appearance]:textfield`}
                onWheel={(e) => e.currentTarget.blur()}
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 space-y-3 sm:space-y-0">
              {/* Back Button */}
              <button
                onClick={() => navigate("/home")}
                type="button"
                className="w-full sm:w-auto px-4 sm:px-6 py-2 text-white rounded-lg font-medium hover:bg-brown-700 transition text-center"
                style={{ backgroundColor: "#8B5E3C" }}
              >
                Back
              </button>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-800 text-center"
              >
                {editData ? "Submit" : "Submit"}
              </button>
            </div>
          </form>

          {/* Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50">
              <div className="bg-white rounded-xl shadow-lg p-6 w-11/12 max-w-6xl max-h-[80vh] overflow-y-auto relative">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 text-xl font-bold"
                >
                  ✖
                </button>
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  सभी रिकॉर्ड
                </h2>
                <FarmerLandInformationTable
                  setIsModalOpen={setIsModalOpen}
                  areaUnits={dropdowns.areaUnits}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
}
