import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Select from "react-select";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";
import {
  getDropdownData,
  insertSeasonalCrop,
  updateSeasonalCrop,
  fetchUnreadMessagesCount,
  insertVarietyRequest,
} from "../../../services/Common";

// ===== Interfaces =====
interface Crop {
  Crop_ID: number;
  Crop_Name: string;
}
interface Variety {
  Variety_ID: number;
  Variety_Name: string;
  Crop_ID: number;
}
interface AreaUnit {
  Area_Unit_ID: number;
  Area_Name: string;
}
interface QtyUnit {
  Qty_Unit_ID: number;
  Qty_Unit_Name: string;
}
interface Quality {
  Product_Quality_ID: number;
  Product_Quality_Name: string;
}
interface Estimation {
  Other_Crop_Production_ID: number;
  Crop_ID: number;
  Month_ID: number;
  Weak_ID: number;
  Variety_ID: number;
  Product_Quality_ID: number;
  Available_Qty: string;
  Qty_Unit_ID: number;
  Rate: number;
  Is_Active: number;
  Year: number;
  Remarks?: string;
  Add_By_User?: string;
  Update_By_User?: string;
  No_Of_Weak?: number;
}

// ===== Form State =====
interface FormState {
  Crop_ID: number | null;
  Variety_ID: number | null;
  Area: string;
  Area_Unit_ID: number | null;
  Product_Quality_ID: number | null;
  Qty_Unit_ID: number | null;
  Year: number;
  Month_ID: number | null;
  Weak_ID: number | null;
  No_Of_Weak: number | null;
  Rate: number | null;
  Review_Completed: number;
  Remarks: string;
  Add_By_User: string;
  Update_By_User: string;
}

// ===== Month/Week/Year Options =====
const monthOptions = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

const weekOptions = [
  { value: 1, label: "पहला सप्ताह (1st Week) - तारीख 1 से 5" },
  { value: 2, label: "दूसरा सप्ताह (2nd Week) - तारीख 6 से 10" },
  { value: 3, label: "तीसरा सप्ताह (3rd Week) - तारीख 11 से 15" },
  { value: 4, label: "चौथा सप्ताह (4th Week) - तारीख 16 से 20" },
  { value: 5, label: "पाँचवाँ सप्ताह (5th Week) - तारीख 21 से 25" },
  { value: 6, label: "छठा सप्ताह (6th Week) - तारीख 26 से 31" },
];

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 11 }, (_, i) => ({
  value: currentYear + i,
  label: (currentYear + i).toString(),
}));

// ===== Required fields =====
const requiredFields = [
  "Crop_ID",
  "Variety_ID",
  "Product_Quality_ID",
  "Qty_Unit_ID",
  "Year",
  "Month_ID",
  "Weak_ID",
  "No_Of_Weak",
  "Rate",
  "Area",
];

// ===== Main Component =====
const SeasonalCrop: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { mode?: string; data?: Estimation };
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const User_ID = user?.User_ID;
  const [unreadCount, setUnreadCount] = useState(0);
  const [dropdownData, setDropdownData] = useState<{
    crops: Crop[];
    varieties: Variety[];
    areaUnits: AreaUnit[];
    qtyUnits: QtyUnit[];
    qualities: Quality[];
  }>({ crops: [], varieties: [], areaUnits: [], qtyUnits: [], qualities: [] });

  const [allVarieties, setAllVarieties] = useState<Variety[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [form, setForm] = useState<FormState>({
    Crop_ID: null,
    Variety_ID: null,
    Area: "",
    Area_Unit_ID: null,
    Product_Quality_ID: null,
    Qty_Unit_ID: null,
    Year: currentYear,
    Month_ID: new Date().getMonth() + 1,
    Weak_ID: null,
    No_Of_Weak: null,
    Rate: null,
    Review_Completed: 0,
    Remarks: "",
    Add_By_User: "",
    Update_By_User: "",
  });

  // ===== Fetch dropdown data =====
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const res = await getDropdownData();
        const { crop, varieties, areaUnits, qtyUnits, qualities } =
          res.data.data;
        setDropdownData({
          crops: crop,
          varieties: [],
          areaUnits,
          qtyUnits,
          qualities,
        });
        setAllVarieties(varieties);

        const user = JSON.parse(localStorage.getItem("user") || "{}");
        setForm((prev) => ({ ...prev, Add_By_User: user?.User_Name }));
      } catch {
        Swal.fire("Error", "Failed to load dropdown data", "error");
      }
    };
    fetchDropdowns();
  }, []);

  // ✅ Fetch unread messages
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await fetchUnreadMessagesCount({ User_ID: User_ID });
        if (response.data?.status === 200) {
          setUnreadCount(Number(response.data.data) || 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread messages:", error);
      }
    };

    if (User_ID) fetchUnreadCount();
  }, [User_ID]);

  // ===== Prefill in edit/copy mode =====
  useEffect(() => {
    if (!state?.mode || !state?.data) return;
    if (dropdownData.crops.length === 0 || allVarieties.length === 0) return;

    const est = state.data;
    const selectedVarieties = allVarieties.filter(
      (v) => v.Crop_ID === est.Crop_ID
    );
    setDropdownData((prev) => ({ ...prev, varieties: selectedVarieties }));

    setForm({
      Crop_ID: est.Crop_ID || null,
      Variety_ID: est.Variety_ID || null,
      Area: est.Available_Qty || "",
      Area_Unit_ID: est.Qty_Unit_ID || null,
      Product_Quality_ID: est.Product_Quality_ID || null,
      Qty_Unit_ID: est.Qty_Unit_ID || null,
      Year: est.Year || currentYear,
      Month_ID: est.Month_ID || new Date().getMonth() + 1,
      Weak_ID: est.Weak_ID || null,
      No_Of_Weak: est.No_Of_Weak || null,
      Rate: est.Rate || null,
      Review_Completed: 0,
      Remarks: est.Remarks || "",
      Add_By_User:
        state.mode === "edit"
          ? est.Add_By_User || ""
          : JSON.parse(localStorage.getItem("user") || "{}")?.User_Name || "",
      Update_By_User: "",
    });
  }, [state, dropdownData.crops, allVarieties]);

  const handleCropChange = (val: number | null) => {
    setForm((prev) => ({ ...prev, Crop_ID: val, Variety_ID: null }));
    const selectedVarieties = allVarieties.filter((v) => v.Crop_ID === val);
    setDropdownData((prev) => ({ ...prev, varieties: selectedVarieties }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => {
      if (["Rate", "No_Of_Weak", "Area"].includes(name)) {
        // Allow empty string for clearing input
        if (value === "" || /^\d*$/.test(value)) {
          return { ...prev, [name]: value === "" ? "" : Number(value) };
        }
        // Ignore invalid (non-numeric) input
        return prev;
      }

      return { ...prev, [name]: value };
    });
  };

  // validation same as before
  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.Crop_ID) newErrors.Crop_ID = "Please select a crop";
    if (!form.Variety_ID) newErrors.Variety_ID = "Please select a variety";
    if (!form.Product_Quality_ID)
      newErrors.Product_Quality_ID = "Please select quality";
    if (!form.Qty_Unit_ID)
      newErrors.Qty_Unit_ID = "Please select quantity unit";
    if (!form.Year) newErrors.Year = "Please select year";
    if (!form.Month_ID) newErrors.Month_ID = "Please select month";
    if (!form.Weak_ID) newErrors.Weak_ID = "Please select week";
    if (form.No_Of_Weak === null || form.No_Of_Weak === undefined)
      newErrors.No_Of_Weak = "Please enter number of weeks";
    if (form.Rate === null || form.Rate === undefined)
      newErrors.Rate = "Please enter rate";
    if (!form.Area) newErrors.Area = "Please enter available quantity";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      Swal.fire({
        title: "संदेश (Message)",
        text: "कृपया सभी फ़ील्ड सही से भरें (Please fill in all the fields correctly)",
        confirmButtonText: "OK",
        allowOutsideClick: false,
      });
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const payload = {
      Other_Crop_Production_ID:
        state?.mode === "edit" ? state?.data?.Other_Crop_Production_ID : null,
      Org_Code: 1,
      User_ID: user?.User_ID,
      Year: form.Year,
      Month_ID: form.Month_ID && form.Month_ID > 0 ? form.Month_ID : null,
      Weak_ID: form.Weak_ID && form.Weak_ID > 0 ? form.Weak_ID : null,
      Crop_ID: form.Crop_ID,
      Variety_ID: form.Variety_ID,
      Product_Quality_ID: form.Product_Quality_ID,
      Available_Qty: form.Area,
      Qty_Unit_ID: form.Qty_Unit_ID,
      No_Of_Weak: form.No_Of_Weak,
      Rate: form.Rate,
      Review_Completed: form.Review_Completed || 0,
      Remarks: form.Remarks,
      Add_By_User: form.Add_By_User || user?.User_Name,
      Update_By_User: user?.User_Name,
    };

    try {
      if (state?.mode === "edit") {
        const result = await Swal.fire({
          title: "(क्या आप निश्चित हैं )Are you sure?",
          text: "इससे रिकॉर्ड अपडेट हो जाएगा (This will update the record)",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "हाँ(Yes), submit",
          cancelButtonText: "नहीं (No)",
        });
        if (!result.isConfirmed) return;
      }

      const res =
        state?.mode === "edit"
          ? await updateSeasonalCrop(payload) // Update API for edit
          : await insertSeasonalCrop(payload); // Insert API for copy or new

      if (res?.data?.success || res?.status === 200) {
        await Swal.fire({
          icon: "success",
          title:
            state?.mode === "edit"
              ? "सफलता (Success)"
              : state?.mode === "copy"
              ? "सफलता (Success)"
              : "सफलता (Success)",
          text:
            state?.mode === "edit"
              ? "डेटा सफलतापूर्वक अपडेट कर दिया गया है (The data has been updated successfully)"
              : state?.mode === "copy"
              ? "डेटा सफलतापूर्वक सबमिट कर दिया गया है (The data has been Submitted successfully)"
              : "डेटा सफलतापूर्वक सबमिट कर दिया गया है (The data has been Submitted successfully)",
        });

        // Reset form
        setForm({
          Crop_ID: null,
          Variety_ID: null,
          Area: "",
          Area_Unit_ID: null,
          Product_Quality_ID: null,
          Qty_Unit_ID: null,
          Year: new Date().getFullYear(),
          Month_ID: null,
          Weak_ID: null,
          No_Of_Weak: null,
          Rate: null,
          Review_Completed: 0,
          Remarks: "",
          Add_By_User: user?.User_Name || "",
          Update_By_User: "",
        });
        setErrors({});

        navigate("/seasonalcrop");
      } else {
        Swal.fire({
          icon: "warning",
          title: "Warning",
          text: res.data?.message || "Operation failed",
        });
      }
    } catch (err: any) {
      Swal.fire({
        icon: "warning",
        title: "Warning",
        text: err?.response?.data?.message || "Something went wrong",
      });
    }
  };

  // inside your component
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestedVariety, setRequestedVariety] = useState("");

  const handleRequestVariety = async () => {
    if (!form.Crop_ID) {
      Swal.fire("Validation Error", "कृपया पहले फसल का नाम चुनें।", "warning");
      return;
    }

    const { value: varietyName } = await Swal.fire({
      title: "Request to Add Variety",
      html: `
      <p>Please provide the details of the variety you want to add:</p>
      <input id="varietyInput" class="swal2-input" placeholder="Enter Variety Name" />
    `,
      icon: "info",
      showCancelButton: true,
      confirmButtonText: `
      <span style="display: flex; align-items: center; gap: 8px;">
        Submit Request
        <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" width="20" height="20" />
      </span>
    `,
      cancelButtonText: "Cancel",
      preConfirm: () => {
        const input = (
          document.getElementById("varietyInput") as HTMLInputElement
        )?.value;
        if (!input) {
          Swal.showValidationMessage("Please enter a variety name.");
        }
        return input;
      },
    });

    if (varietyName) {
      const crop = dropdownData.crops.find((c) => c.Crop_ID === form.Crop_ID);
      const cropName = crop ? crop.Crop_Name : "Unknown";

      // ✅ Get dynamic user id
      const requestedBy = user?.User_ID || "Unknown";
      const requestedByName = user?.User_Name || "Anonymous";

      try {
        // 1. Save request in DB
        await insertVarietyRequest({
          Crop_ID: form.Crop_ID,
          requested_variety_name: varietyName,
          requested_by: requestedBy,
          Add_By_User: requestedBy,
        });

        // 2. Prepare WhatsApp message
        const message = `*Alert*
There is a Request For adding new variety. Please add it.

Crop_Name: ${cropName}
Crop_ID: ${form.Crop_ID}
Requested_Variety_Name: ${varietyName}
Requested_By: ${requestedByName} (ID: ${requestedBy})

Thanks`;

        // 3. Redirect to WhatsApp
        const phoneNumber = "917000688337"; // 👈 admin number
        const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
          message
        )}`;
        window.open(url, "_blank");

        navigate("/home");
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to save request in database";
        console.error("Request Error:", errorMessage);
        Swal.fire("Error", "Failed to save request in database", "error");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5] ">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={User_ID} unreadCount={unreadCount} />
        </div>
      </div>
      <div className="flex justify-center items-center min-h-screen bg-[#E4F5D5] mt-5">
        <div className="w-full max-w-5xl bg-white rounded-md shadow p-6 relative">
          {/* Header */}
          <div className="flex justify-between items-center border-b pb-3 mb-4">
            <nav className="text-sm font-medium">
              <a
                href="/home"
                className="text-green-700 hover:underline  text-2xl"
              >
                Home
              </a>
              <span className="text-gray-500  text-2xl">
                {" "}
                /Supply - Perennial / Seasonal Crop
              </span>
            </nav>

            <button
              type="button"
              onClick={() => navigate("/seasonalcrop-table")}
              className="px-4 py-1 bg-yellow-600 text-white font-bold rounded hover:bg-yellow-800 transition text-lg"
            >
              View Crop
            </button>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mb-6">
            आपूर्ति - बारहमासी / मौसमी फसल (Supply - Perennial / Seasonal Crop)
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <SelectField
              label="फसल का नाम (Crop Name)"
              name="Crop_ID"
              value={form.Crop_ID}
              options={dropdownData.crops.map((c) => ({
                value: c.Crop_ID,
                label: c.Crop_Name,
              }))}
              onChange={(cropId) => {
                setForm((prev) => ({
                  ...prev,
                  Crop_ID: cropId,
                  Variety_ID: null,
                }));

                const selectedVarieties = allVarieties.filter(
                  (v) => v.Crop_ID === cropId
                );
                setDropdownData((prev) => ({
                  ...prev,
                  varieties: selectedVarieties,
                }));
              }}
              error={errors.Crop_ID}
              placeholder="Select Crop"
            />

            <SelectField
              label="वेरायटी (Variety)"
              name="Variety_ID"
              value={form.Variety_ID}
              options={[
                ...dropdownData.varieties.map((v) => ({
                  value: v.Variety_ID,
                  label: v.Variety_Name,
                })),
                { value: -1, label: "Request New Variety" }, // ✅ handled cleanly
              ]}
              onChange={async (val, option) => {
                if (val === -1) {
                  await handleRequestVariety();
                  return;
                }
                setForm((prev) => ({ ...prev, Variety_ID: val }));
              }}
              error={errors.Variety_ID}
              placeholder="Select Variety"
            />

            <SelectField
              label="उत्पाद की गुणवत्ता (Product Quality)"
              name="Product_Quality_ID"
              value={form.Product_Quality_ID}
              options={dropdownData.qualities.map((q) => ({
                value: q.Product_Quality_ID,
                label: q.Product_Quality_Name,
              }))}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, Product_Quality_ID: val }))
              }
              error={errors.Product_Quality_ID}
              placeholder="Select Quality"
            />
            <InputField
              label="क्षेत्रफल (Area)"
              name="Area"
              value={form.Area}
              onChange={handleChange}
              error={errors.Area}
              placeholder="Enter Area"
            />
            <SelectField
              label="इकाई - अनुमानित उत्पादन (Unit - Available Quantity)"
              name="Qty_Unit_ID"
              value={form.Qty_Unit_ID}
              options={dropdownData.qtyUnits.map((u) => ({
                value: u.Qty_Unit_ID,
                label: u.Qty_Unit_Name,
              }))}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, Qty_Unit_ID: val }))
              }
              error={errors.Qty_Unit_ID}
              placeholder="Select Quantity Unit"
            />
            <InputField
              label="दर (Rate)"
              name="Rate"
              value={form.Rate}
              className="mt-1 w-full border rounded p-2 no-spinner
                [&::-webkit-inner-spin-button]:appearance-none
             [&::-webkit-outer-spin-button]:appearance-none
             [&::-moz-appearance]:textfield"
              onWheel={(e) => e.currentTarget.blur()}
              onChange={handleChange}
              type="number"
              error={errors.Rate}
              placeholder="Enter Rate"
            />
            <SelectField
              label="वर्ष (Year)"
              name="Year"
              value={form.Year}
              options={yearOptions}
              onChange={(val) => setForm((prev) => ({ ...prev, Year: val }))}
              error={errors.Year}
            />
            <SelectField
              label="महीना (Month)"
              name="Month_ID"
              value={form.Month_ID}
              options={monthOptions}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, Month_ID: val }))
              }
              error={errors.Month_ID}
              placeholder="Select Month"
            />
            <SelectField
              label="फसल कटाई प्रारंभ सप्ताह (Harvest Start Week)"
              name="Weak_ID"
              value={form.Weak_ID}
              options={weekOptions}
              onChange={(val) => setForm((prev) => ({ ...prev, Weak_ID: val }))}
              error={errors.Weak_ID}
              placeholder="Select Week"
            />
            <InputField
              label="सप्ताह की संख्या (No of Weeks)"
              name="No_Of_Weak"
              value={form.No_Of_Weak}
              onChange={handleChange}
              error={errors.No_Of_Weak}
              placeholder="Enter Number of Weeks"
            />

            <div className="p-4 bg-white rounded-md border shadow-sm">
              <label className="font-semibold text-gray-700">
                टिप्पणी (Remarks)
              </label>
              <textarea
                name="Remarks"
                value={form.Remarks}
                onChange={handleChange}
                className="mt-1 w-full border rounded p-2"
                rows={3}
                placeholder="Enter any remarks..."
              />
            </div>

            <div className="flex justify-end gap-4">
              <button
                onClick={() => navigate("/home")}
                type="button"
                className="px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition text-lg"
                style={{ backgroundColor: "#8B5E3C" }} // Brown shade
              >
                Back
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition text-lg"
              >
                Submit
              </button>
            </div>
          </form>

          {showRequestModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white p-6 rounded shadow-lg w-96">
                <h3 className="font-bold mb-3">नई वेरायटी रिक्वेस्ट करें</h3>
                <input
                  type="text"
                  value={requestedVariety}
                  onChange={(e) => setRequestedVariety(e.target.value)}
                  placeholder="वेरायटी का नाम लिखें"
                  className="w-full p-2 border rounded mb-4"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowRequestModal(false)}
                    className="px-4 py-2 bg-gray-300 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRequestVariety}
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className=" mt-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default SeasonalCrop;

interface SelectFieldProps {
  label: string;
  value: number | null;
  options: { value: number; label: string }[];
  onChange: (
    val: number | null,
    option?: { value: number; label: string } | null
  ) => void;
  error?: string;
  placeholder?: string;
  name?: string;
}

const SelectField = ({
  label,
  value,
  options,
  onChange,
  error,
  placeholder,
  name,
}: SelectFieldProps) => (
  <div className="p-4 bg-white rounded-md border shadow-sm">
    <label className="font-semibold text-gray-700 text-lg">
      {label}
      {name && requiredFields.includes(name) && (
        <span className="text-red-500"> *</span>
      )}
    </label>

    <Select
      options={options}
      value={value ? options.find((o) => o.value === value) : null}
      onChange={(selected) =>
        onChange(selected?.value ?? null, selected ?? null)
      }
      isClearable
      placeholder={placeholder}
    />

    {error && <p className="text-red-500 text-sm">{error}</p>}
  </div>
);

interface InputFieldProps {
  label: string;
  name: string;
  value: any;
  onChange: (e: React.ChangeEvent<any>) => void;
  onWheel?: (e: React.WheelEvent<HTMLInputElement>) => void; // ✅ Add this
  error?: string;
  type?: string;
  placeholder?: string;
  className?: string;
}
const InputField = ({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  className,
}: InputFieldProps) => (
  <div className="p-4 bg-white rounded-md border shadow-sm">
    <label className="font-semibold text-gray-700">
      {label}
      {requiredFields.includes(name) && (
        <span className="text-red-500"> *</span>
      )}
    </label>
    <input
      type={type}
      name={name}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      className={`mt-1 w-full border rounded p-2 ${className || ""}`}
    />
    {error && <p className="text-red-500 text-sm">{error}</p>}
  </div>
);
