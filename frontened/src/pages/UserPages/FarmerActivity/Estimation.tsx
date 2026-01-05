// EstimationForm.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import Select from "react-select";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { HiOutlinePencil, HiOutlineClipboardDocument } from "react-icons/hi2";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";
import {
  getDropdownData,
  getEstimations,
  createEstimation,
  updateEstimation,
  toggleEstimation,
  insertVarietyRequest,
  fetchUnreadMessagesCount,
} from "../../../services/Common";

// ================= INTERFACES =================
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
  Estimation_Production_ID: number;
  Crop_ID: number;
  Variety_ID: number;
  Area_Unit_ID: number;
  Product_Quality_ID: number;
  Qty_Unit_ID: number;
  crop: { Crop_Name: string };
  variety: { Variety_Name: string };
  quality: { Product_Quality_Name: string };
  areaUnit: { Area_Name: string };
  Area: string;
  Estimation_Production_From: string;
  Estimation_Production_To: string;
  qtyUnit: { Qty_Unit_Name: string };
  Remarks: string;
  Is_Active: boolean;
}

// ================= ESTIMATION TABLE =================
interface EstimationTableProps {
  setIsModalOpen: (value: boolean) => void;
}
const EstimationTable: React.FC<EstimationTableProps> = ({
  setIsModalOpen,
}) => {
  const navigate = useNavigate();
  const [estimations, setEstimations] = useState<Estimation[]>([]);
  const [loading, setLoading] = useState(true);

  // Add EstimationParams interface
  interface EstimationParams {
    page?: number;
    limit?: number;
    User_ID?: number;
    Year_Season_ID?: string;
    Estimation_Production_ID?: number;
  }

  const [page, setPage] = useState(1); // currentPage
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0); // total
  const rowsPerPage = 10;

  const handleEdit = (est: Estimation) => {
    setIsModalOpen(false);
    navigate(`/estimation/edit/${est.Estimation_Production_ID}`, {
      state: { mode: "edit", data: est },
    });
  };

  const handleCopy = (est: Estimation) => {
    setIsModalOpen(false);
    navigate(`/estimation/copy/${est.Estimation_Production_ID}`, {
      state: { mode: "copy", data: est },
    });
  };

  const fetchEstimations = async (pageNumber = 1) => {
    try {
      setLoading(true);

      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const seasonId = localStorage.getItem("seasonId"); // this is Year_Season_ID

      const res = await getEstimations({
        page: pageNumber,
        limit: rowsPerPage,
        User_ID: user?.User_ID,
        Year_Season_ID: seasonId,
      } as EstimationParams);

      if (res.data.success) {
        setEstimations(res.data.data);
        setTotalPages(res.data.totalPages || 1);
        setTotalRecords(res.data.totalRecords || 0);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  }; // isse Season_ID kha se ayegi

  useEffect(() => {
    fetchEstimations(page);
  }, [page]);

  const toggleStatus = async (id: number, currentStatus: boolean) => {
    console.log("🟢 currentStatus:", currentStatus, typeof currentStatus);

    // true = Active, false = Inactive
    const isCurrentlyActive = currentStatus;

    const actionText = isCurrentlyActive ? "InActive" : "Active";
    const actionTitle = isCurrentlyActive ? "InActive" : "Active";

    const result = await Swal.fire({
      title: "क्या आप सुनिश्चित हैं (Are you sure)?",
      text: `क्या आप वाकई इस फसल को ${actionText} करना चाहते हैं?Are you sure you want to ${actionText} this crop?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: isCurrentlyActive ? "#d33" : "#157347", // red for deactivate, green for activate
      cancelButtonColor: "#6c757d",
      confirmButtonText: `हाँ (Yes), ${actionTitle} `,
      cancelButtonText: "नहीं (No)",
    });

    if (!result.isConfirmed) return;

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const res = await toggleEstimation({
        Estimation_Production_ID: id,
        Is_Active: isCurrentlyActive ? 0 : 1,
        Update_By_User: user?.User_Name,
      });

      if (res.data.success) {
        Swal.fire(
          "सफलता (Success)",
          " फसल अनुमान स्थिति सफलतापूर्वक अपडेट की गई है। ( Crop Estimate status has been successfully updated.)",
          "success"
        );
        fetchEstimations();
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
              <th className="px-3 py-2 text-left border border-gray-300">
                फसल
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                वेरायटी
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                गुणवत्ता
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                क्षेत्रफल
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                उत्पादन
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                टिप्पणी
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                Status
              </th>
              <th className="px-3 py-2 text-left border border-gray-300">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {estimations.map((est) => (
              <tr
                key={est.Estimation_Production_ID}
                className="border border-gray-300"
              >
                <td className="px-3 py-1 border border-gray-300">
                  {est.crop?.Crop_Name}
                </td>
                <td className="px-3 py-1 border border-gray-300">
                  {est.variety?.Variety_Name}
                </td>
                <td className="px-3 py-1 border border-gray-300">
                  {est.quality?.Product_Quality_Name}
                </td>
                <td className="px-3 py-1 border border-gray-300">
                  {est.Area} {est.areaUnit?.Area_Name}
                </td>
                <td className="px-3 py-1 border border-gray-300">
                  {est.Estimation_Production_From} -{" "}
                  {est.Estimation_Production_To} {est.qtyUnit?.Qty_Unit_Name}
                </td>

                <td className="px-3 py-1 border border-gray-300">
                  {est.Remarks}
                </td>
                <td className="px-3 py-1 border border-gray-300">
                  <button
                    onClick={() =>
                      toggleStatus(est.Estimation_Production_ID, est.Is_Active)
                    }
                    className={`min-w-[100px] px-2 py-1 rounded text-white text-xs text-center ${
                      est.Is_Active
                        ? "bg-[#157347] hover:bg-[#16A03E]"
                        : "bg-[#BB2D3B] hover:bg-[#FF5C5C]"
                    }`}
                  >
                    {est.Is_Active ? "Active" : "InActive"}
                  </button>
                </td>

                <td className="px-3 py-1 flex gap-2">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* Pagination */}
        <div className="flex items-center justify-between gap-2 w-full sm:w-auto overflow-x-auto scrollbar-hide px-1 mt-6 px-2">
          <div className="text-sm text-gray-600">
            Showing {(page - 1) * rowsPerPage + 1} to{" "}
            {Math.min(page * rowsPerPage, totalRecords)} of {totalRecords}{" "}
            results
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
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
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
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

// ================= ESTIMATION FORM =================
const Estimation = () => {
  const navigate = useNavigate();
  //  const { id: paramId } = useParams();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { mode: modeParam = "add", id: paramId } = useParams();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const User_ID = user?.User_ID;
  const [unreadCount, setUnreadCount] = useState(0);
  const mode: "add" | "edit" | "copy" =
    modeParam === "edit" || modeParam === "copy"
      ? (modeParam as "edit" | "copy")
      : "add";

  const locationState = location.state as { data?: any } | undefined;
  const incomingData = locationState?.data;
  // const copyData = location?.state?.copyData || null;

  const [dropdownData, setDropdownData] = useState<{
    crops: Crop[];
    varieties: Variety[];
    areaUnits: AreaUnit[];
    qtyUnits: QtyUnit[];
    qualities: Quality[];
  }>({
    crops: [],
    varieties: [],
    areaUnits: [],
    qtyUnits: [],
    qualities: [],
  });

  const [allVarieties, setAllVarieties] = useState<Variety[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [form, setForm] = useState({
    Estimation_Production_ID: null as number | null, // only for edit
    Crop_ID: null as number | null,
    Variety_ID: null as number | null,
    Area: "",
    Area_Unit_ID: null as number | null,
    Product_Quality_ID: null as number | null,
    Estimation_Production_From: "",
    Estimation_Production_To: "",
    Qty_Unit_ID: null as number | null,
    Remarks: "",
  });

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

  useEffect(() => {
    getDropdownData().then((res) => {
      const { crop, varieties, areaUnits, qtyUnits, qualities } = res.data.data;
      setDropdownData({
        crops: crop,
        varieties: [],
        areaUnits,
        qtyUnits,
        qualities,
      });
      setAllVarieties(varieties);
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;

    // ❌ Prevent negative numbers
    let newValue = value;
    if (newValue !== "" && Number(newValue) < 0) newValue = "0";

    setForm((prev) => ({ ...prev, [name]: newValue }));

    // ✅ Remove inline error dynamically if field is filled
    setErrors((prev) => {
      const newErrors = { ...prev };
      if (newValue && newErrors[name]) delete newErrors[name];
      return newErrors;
    });
  };

  // validate
  const validate = () => {
    let newErrors: { [key: string]: string } = {};
    if (!form.Crop_ID)
      newErrors.Crop_ID = "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (!form.Variety_ID)
      newErrors.Variety_ID = "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (!form.Area)
      newErrors.Area = "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (!form.Area_Unit_ID)
      newErrors.Area_Unit_ID =
        "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (!form.Product_Quality_ID)
      newErrors.Product_Quality_ID =
        "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (!form.Estimation_Production_From)
      newErrors.Estimation_Production_From =
        "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (!form.Estimation_Production_To)
      newErrors.Estimation_Production_To =
        "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    if (
      parseFloat(form.Estimation_Production_To) <
      parseFloat(form.Estimation_Production_From)
    ) {
      newErrors.Estimation_Production_To =
        "अनुमानित उत्पादन सीमा गलत है। Quantity To को Quantity From से अधिक होना चाहिए। (Incorrect Estimated Production Range. To value should be greater than From value.)";
    }
    if (!form.Qty_Unit_ID)
      newErrors.Qty_Unit_ID = "यह फ़ील्ड अनिवार्य है (This field is mandatory)";
    return newErrors;
  };
  const handleSubmit = async (e: React.FormEvent, isAddMore = false) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors); // ✅ inline errors

    // ✅ check if any field has mandatory error
    const hasRequiredError = Object.values(validationErrors).some((msg) =>
      msg.includes("अनिवार्य है")
    );

    // if (hasRequiredError) {
    //   Swal.fire({
    //     title: "संदेश (Message)",
    //     text: "कृपया सभी अनिवार्य फ़ील्ड सही से भरें (Please fill in all the required fields correctly)",
    //     confirmButtonText: "OK",
    //     allowOutsideClick: false,
    //   });
    //   return;
    // }

    // ✅ check if ANY error exists (mandatory OR logical)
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
    const seasonId = localStorage.getItem("seasonId");

    let payload: any = {
      ...form,
      User_ID: user?.User_ID,
      Year_Season_ID: parseInt(seasonId || "0"),
      Add_By_User: user?.User_Name,
    };

    // Ensure ID is included in edit, but excluded in copy
    if (mode === "copy") {
      delete payload.Estimation_Production_ID;
    } // Ensure ID is present in edit mode only
    else if (mode === "edit") {
      payload.Estimation_Production_ID = Number(paramId);
    }

    try {
      if (mode === "edit") {
        const confirm = await Swal.fire({
          title: "(क्या आप निश्चित हैं )Are you sure?",
          text: "इससे रिकॉर्ड अपडेट हो जाएगा (This will update the record)",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "हाँ(Yes), update",
          cancelButtonText: "नहीं (No)",
          allowOutsideClick: false,
        });

        if (!confirm.isConfirmed) return;
        console.log("Submitting update with payload:", payload);

        const res = await updateEstimation(payload);
        if (res.data.success) {
          Swal.fire({
            title: "सफलता(Success)",
            text: "डेटा सफलतापूर्वक अपडेट कर दिया गया है (The data has been updated successfully)",
            icon: "success",
            confirmButtonText: "OK",
            allowOutsideClick: false,
          }).then((result) => {
            if (result.isConfirmed) {
              navigate("/home"); // ✅ only after user clicks OK
            }
          });
        }
      } else {
        const res = await createEstimation(payload);
        if (res.data.success) {
          Swal.fire({
            title: "सफलता (Success)",
            text: "डेटा सफलतापूर्वक सबमिट कर दिया गया है (The data has been Submitted successfully)",

            icon: "success",
            confirmButtonText: "OK",
            allowOutsideClick: false,
          }).then((result) => {
            if (result.isConfirmed) {
              if (isAddMore) {
                // ✅ Add More flow
                setForm({
                  Estimation_Production_ID: null,
                  Crop_ID: null,
                  Variety_ID: null,
                  Area: "",
                  Area_Unit_ID: null,
                  Product_Quality_ID: null,
                  Estimation_Production_From: "",
                  Estimation_Production_To: "",
                  Qty_Unit_ID: null,
                  Remarks: "",
                });
                navigate("/estimation");
              } else {
                navigate("/home"); // ✅ Normal submit flow
              }
            }
          });
        }
      }
    } catch (err: any) {
      console.error("❌ Estimation Submit Error:", err);

      let errorMessage = "Something went wrong. Please try again.";

      if (err.response?.data?.message) {
        // ✅ backend ka message directly use karo
        errorMessage = err.response.data.message;
      } else if (err.message) {
        // ✅ fallback for network / axios error
        errorMessage = err.message;
      }

      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage,
        confirmButtonText: "OK",
        allowOutsideClick: false,
      });
    }
  };

  useEffect(() => {
    if (mode === "edit" && paramId) {
      console.log("Fetching data for ID:", paramId);

      getEstimations({
        Estimation_Production_ID: Number(paramId),
      })
        .then((res) => {
          if (res.data.success) {
            const estArray = res.data.data as Estimation[]; // This is the array of estimations
            console.log("Backend response:", res.data);

            // Find the specific estimation object from the array
            const est = estArray.find(
              (item: Estimation) =>
                item.Estimation_Production_ID === Number(paramId)
            );

            if (!est) {
              console.error("No estimation found with ID:", paramId);
              return;
            }

            const selectedVarieties = allVarieties.filter(
              (v) => v.Crop_ID === est.Crop_ID
            );

            setDropdownData((prev) => ({
              ...prev,
              varieties: selectedVarieties,
            }));

            setForm({
              Estimation_Production_ID: est.Estimation_Production_ID,
              Crop_ID: est.Crop_ID || null,
              Variety_ID: est.Variety_ID || null,
              Area: est.Area || "",
              Area_Unit_ID: est.Area_Unit_ID || null,
              Product_Quality_ID: est.Product_Quality_ID || null,
              Estimation_Production_From: est.Estimation_Production_From || "",
              Estimation_Production_To: est.Estimation_Production_To || "",
              Qty_Unit_ID: est.Qty_Unit_ID || null,
              Remarks: est.Remarks || "",
            });
          } else {
            console.error("Error fetching estimation:", res.data.message);
          }
        })
        .catch((err) => {
          console.error("Error fetching estimation:", err);
        });
    }
  }, [mode, paramId, allVarieties]);

  // 🔹 Copy mode populate
  useEffect(() => {
    if (mode === "copy" && incomingData) {
      const selectedVarieties = allVarieties.filter(
        (v) => v.Crop_ID === incomingData.Crop_ID
      );
      setDropdownData((prev) => ({ ...prev, varieties: selectedVarieties }));

      setForm({
        Estimation_Production_ID: null,
        Crop_ID: incomingData.Crop_ID || null,
        Variety_ID: incomingData.Variety_ID || null,
        Area: incomingData.Area || "",
        Area_Unit_ID: incomingData.Area_Unit_ID || null,
        Product_Quality_ID: incomingData.Product_Quality_ID || null,
        Estimation_Production_From:
          incomingData.Estimation_Production_From || "",
        Estimation_Production_To: incomingData.Estimation_Production_To || "",
        Qty_Unit_ID: incomingData.Qty_Unit_ID || null,
        Remarks: incomingData.Remarks || "",
      });
    }
  }, [mode, incomingData, allVarieties]);

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5] ">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={User_ID} unreadCount={unreadCount} />
        </div>
      </div>

      {/* ✅ Main Content */}
      <div className="flex justify-center items-center flex-1 px-4 mt-5">
        <div className="relative w-full max-w-5xl bg-white/90 rounded-2xl shadow-lg p-6">
          {/* Header */}
          <div className="flex justify-between items-center border-b pb-3 mb-4">
            <nav className="text-sm font-medium">
              {/* Back Button */}

              {/* {/* <a href="/home" className="text-blue-600 hover:underline">
              Home
            </a> */}
              <a
                href="/home"
                className="text-green-700 hover:underline text-2xl"
              >
                Home/
              </a>
              <span className="text-gray-500 text-2xl"> Estimation</span>
            </nav>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2 bg-yellow-600 text-white rounded-lg text-lg font-bold hover:bg-yellow-700"
            >
              View Crops
            </button>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            बुआई एवं अनुमानित उत्पादन (Sowing and Estimated Production)
          </h2>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* ✅ यहां crop, variety, area, आदि आपके पहले वाले code जैसे ही रहेंगे */}
            {/* मैंने ऊपर compact किया है */}

            <div className="p-4 bg-white rounded-md border shadow-sm">
              <label className="font-semibold text-gray-700 text-lg">
                फसल का नाम (Crop Name) <span className="text-red-500">*</span>
              </label>

              <Select
                name="Crop_ID"
                options={dropdownData.crops.map((c) => ({
                  value: c.Crop_ID,
                  label: c.Crop_Name,
                }))}
                value={
                  form.Crop_ID
                    ? {
                        value: form.Crop_ID,
                        label:
                          dropdownData.crops.find(
                            (c) => c.Crop_ID === form.Crop_ID
                          )?.Crop_Name || "",
                      }
                    : null
                }
                onChange={(selected) => {
                  const cropId = selected ? selected.value : null;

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
                placeholder="Select Crop"
                isClearable
              />

              {errors.Crop_ID && (
                <p className="text-red-500 text-sm">{errors.Crop_ID}</p>
              )}
            </div>

            <div className="p-4 bg-white rounded-md border shadow-sm">
              <label className="font-semibold text-gray-700 text-lg">
                वेरायटी (Variety) <span className="text-red-500">*</span>
              </label>

              <Select
                name="Variety_ID"
                options={[
                  ...dropdownData.varieties.map((v) => ({
                    value: v.Variety_ID,
                    label: v.Variety_Name,
                  })),
                  { value: -1, label: "Request New Variety" } as any, // ✅ hack: force any
                ]}
                value={
                  form.Variety_ID
                    ? {
                        value: form.Variety_ID,
                        label:
                          dropdownData.varieties.find(
                            (v) => v.Variety_ID === form.Variety_ID
                          )?.Variety_Name || "",
                      }
                    : null
                }
                onChange={async (selected) => {
                  if (selected?.value === -1) {
                    // ✅ popup open
                    await handleRequestVariety();
                    return;
                  }

                  setForm((prev) => ({
                    ...prev,
                    Variety_ID: selected?.value || null,
                  }));
                }}
                placeholder="Slect Variety"
                className="mt-1"
                isClearable
              />

              {errors.Variety_ID && (
                <p className="text-red-500 text-sm">{errors.Variety_ID}</p>
              )}
            </div>

            {/* Area */}
            {/* Area */}
            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                क्षेत्रफल (Area) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="Area"
                value={form.Area}
                onChange={(e) => {
                  const value = e.target.value;
                  if (Number(value) < 0) return;
                  handleChange(e);
                }}
                placeholder="Enter Area"
                className="mt-1 w-full border rounded p-2 no-spinner
                [&::-webkit-inner-spin-button]:appearance-none
             [&::-webkit-outer-spin-button]:appearance-none
             [&::-moz-appearance]:textfield"
                onWheel={(e) => e.currentTarget.blur()}
              />
              {errors.Area && (
                <p className="text-red-500 text-sm">{errors.Area}</p>
              )}
            </div>

            {/* Area Unit */}
            {/* Area Unit */}
            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                इकाई - क्षेत्रफल (Unit - Area){" "}
                <span className="text-red-500">*</span>
              </label>

              <Select
                name="Area_Unit_ID"
                options={dropdownData.areaUnits.map((unit) => ({
                  value: unit.Area_Unit_ID,
                  label: unit.Area_Name,
                }))}
                value={
                  form.Area_Unit_ID
                    ? {
                        value: form.Area_Unit_ID,
                        label:
                          dropdownData.areaUnits.find(
                            (unit) => unit.Area_Unit_ID === form.Area_Unit_ID
                          )?.Area_Name || "",
                      }
                    : null
                }
                onChange={(selected) => {
                  setForm((prev) => ({
                    ...prev,
                    Area_Unit_ID: selected?.value ?? null,
                  }));
                }}
                placeholder="Select Area Unit"
                className="mt-1"
                isClearable
              />

              {errors.Area_Unit_ID && (
                <p className="text-red-500 text-sm">{errors.Area_Unit_ID}</p>
              )}
            </div>

            {/* Product Quality */}
            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                गुणवत्ता (Product Quality){" "}
                <span className="text-red-500">*</span>
              </label>

              <Select
                name="Product_Quality_ID"
                options={dropdownData.qualities.map((q) => ({
                  value: q.Product_Quality_ID,
                  label: q.Product_Quality_Name,
                }))}
                value={
                  form.Product_Quality_ID
                    ? {
                        value: form.Product_Quality_ID,
                        label:
                          dropdownData.qualities.find(
                            (q) =>
                              q.Product_Quality_ID === form.Product_Quality_ID
                          )?.Product_Quality_Name || "",
                      }
                    : null
                }
                onChange={(selected) => {
                  setForm((prev) => ({
                    ...prev,
                    Product_Quality_ID: selected?.value ?? null,
                  }));
                }}
                placeholder="Select Product Quality"
                className="mt-1"
                isClearable
              />

              {errors.Product_Quality_ID && (
                <p className="text-red-500 text-sm">
                  {errors.Product_Quality_ID}
                </p>
              )}
            </div>

            {/* Estimation From - To */}
            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                अनुमानित उत्पादन (Estimated Production){" "}
                <span className="text-red-500">*</span>
              </label>

              <div className="flex gap-4 mt-1">
                {/* From Input */}
                <input
                  type="text"
                  name="Estimation_Production_From"
                  value={form.Estimation_Production_From}
                  placeholder="From"
                  className={`w-1/2 border p-2 rounded ${
                    errors.Estimation_Production_From ? "border-red-500" : ""
                  }`}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "" || /^\d*\.?\d*$/.test(value)) {
                      const from = parseFloat(value);
                      const to = parseFloat(form.Estimation_Production_To);

                      if (!isNaN(from) && !isNaN(to) && from >= to) {
                        setForm((prev) => ({
                          ...prev,
                          Estimation_Production_From: value,
                        }));
                        setErrors((prev) => ({
                          ...prev,
                          Estimation_Production_From:
                            "अनुमानित उत्पादन सीमा गलत है। Quantity From को Quantity To से अधिक नहीं होना चाहिए। (Incorrect Estimated Production Range. From value should be smaller than To value.)",
                        }));
                      } else {
                        setForm((prev) => ({
                          ...prev,
                          Estimation_Production_From: value,
                        }));
                        setErrors((prev) => ({
                          ...prev,
                          Estimation_Production_From: "",
                        }));
                      }
                    }
                  }}
                />

                {/* To Input */}
                <input
                  type="text"
                  name="Estimation_Production_To"
                  value={form.Estimation_Production_To}
                  placeholder="To"
                  className={`w-1/2 border p-2 rounded ${
                    errors.Estimation_Production_To ? "border-red-500" : ""
                  }`}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "" || /^\d*\.?\d*$/.test(value)) {
                      const from = parseFloat(form.Estimation_Production_From);
                      const to = parseFloat(value);

                      if (!isNaN(from) && !isNaN(to) && to <= from) {
                        setForm((prev) => ({
                          ...prev,
                          Estimation_Production_To: value,
                        }));
                        setErrors((prev) => ({
                          ...prev,
                          Estimation_Production_To:
                            "अनुमानित उत्पादन सीमा गलत है। Quantity To को Quantity From से अधिक होना चाहिए। (Incorrect Estimated Production Range. To value should be greater than From value.)",
                        }));
                      } else {
                        setForm((prev) => ({
                          ...prev,
                          Estimation_Production_To: value,
                        }));
                        setErrors((prev) => ({
                          ...prev,
                          Estimation_Production_To: "",
                        }));
                      }
                    }
                  }}
                />
              </div>

              {/* Error Messages */}
              {(errors.Estimation_Production_From ||
                errors.Estimation_Production_To) && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.Estimation_Production_From ||
                    errors.Estimation_Production_To}
                </p>
              )}
            </div>

            {/* Qty Unit */}
            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                इकाई - अनुमानित उत्पादन (Unit - Estimated Production)
                <span className="text-red-500"> *</span>
              </label>

              <Select
                name="Qty_Unit_ID"
                options={dropdownData.qtyUnits.map((unit) => ({
                  value: unit.Qty_Unit_ID,
                  label: unit.Qty_Unit_Name,
                }))}
                value={
                  form.Qty_Unit_ID
                    ? {
                        value: form.Qty_Unit_ID,
                        label:
                          dropdownData.qtyUnits.find(
                            (unit) => unit.Qty_Unit_ID === form.Qty_Unit_ID
                          )?.Qty_Unit_Name || "",
                      }
                    : null
                }
                onChange={(selected) => {
                  setForm((prev) => ({
                    ...prev,
                    Qty_Unit_ID: selected?.value ?? null,
                  }));
                }}
                placeholder="Select Quantity"
                className="mt-1"
                isClearable
              />

              {errors.Qty_Unit_ID && (
                <p className="text-red-500 text-sm">{errors.Qty_Unit_ID}</p>
              )}
            </div>

            {/* Remarks */}
            <div className="p-4 bg-white rounded-md border shadow-sm text-lg">
              <label className="font-semibold text-gray-700">
                टिप्पणी (Remarks)
              </label>
              <textarea
                name="Remarks"
                value={form.Remarks}
                onChange={handleChange}
                className="mt-1 w-full border rounded p-2"
                rows={3}
              />
            </div>

            {/* Buttons */}
            {/* <div className="flex justify-between items-center gap-4 text-lg">
              
              <button
                onClick={() => navigate("/yearseason")}
                type="button"
                className="px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition"
                style={{ backgroundColor: "#8B5E3C" }} // Brown shade
              >
                Back
              </button>

      
              <div className="flex justify-end gap-4 text-lg">
             
                {mode !== "edit" && mode !== "copy" && (
                  <button
                    type="button"
                    className="px-6 py-2 bg-yellow-700 text-white rounded-lg font-medium hover:bg-yellow-800"
                    onClick={async (e) => {
                      const result = await Swal.fire({
                        title: " क्या आप निश्चित हैं?(Are you sure?)",
                        text: "(क्या आप यह डेटा सबमिट करना चाहते हैं और और भी जोड़ना चाहते हैं?)Do you want to submit this data and add more?",
                        icon: "question",
                        showCancelButton: true,

                        confirmButtonText: "हाँ(Yes), submit",
                        cancelButtonText: "नहीं (No)",
                        allowOutsideClick: false,
                      });
                      if (result.isConfirmed) {
                        handleSubmit(e, true);
                        // 👉 add more behavior
                      }
                    }}
                  >
                    Add Crop+
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  {mode === "edit"
                    ? "Submit"
                    : mode === "copy"
                    ? "Submit"
                    : "Submit"}
                </button>
              </div>
            </div> */}

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-base sm:text-lg">
              {/* Back Button (Left side) */}
              <button
                onClick={() => navigate("/yearseason")}
                type="button"
                className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition text-center"
                style={{ backgroundColor: "#8B5E3C" }}
              >
                Back
              </button>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 w-full sm:w-auto">
                {/* Show "Add More+" only if it's NOT edit or copy mode */}
                {mode !== "edit" && mode !== "copy" && (
                  <button
                    type="button"
                    className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-yellow-700 text-white rounded-lg font-medium hover:bg-yellow-800 text-center"
                    onClick={async (e) => {
                      const result = await Swal.fire({
                        title: "क्या आप निश्चित हैं?(Are you sure?)",
                        text: "(क्या आप यह डेटा सबमिट करना चाहते हैं और और भी जोड़ना चाहते हैं?)Do you want to submit this data and add more?",
                        icon: "question",
                        showCancelButton: true,
                        confirmButtonText: "हाँ(Yes), submit",
                        cancelButtonText: "नहीं (No)",
                        allowOutsideClick: false,
                      });
                      if (result.isConfirmed) {
                        handleSubmit(e, true);
                      }
                    }}
                  >
                    Add Crop+
                  </button>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-800 text-center"
                >
                  {mode === "edit"
                    ? "Submit"
                    : mode === "copy"
                    ? "Submit"
                    : "Submit"}
                </button>
              </div>
            </div>
          </form>

          {/* MODAL */}
          {isModalOpen && (
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 z-50 w-11/12 max-w-6xl">
              <div className="bg-white rounded-xl shadow-lg p-6 mt-4 relative border">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
                >
                  ✖
                </button>
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  सभी रिकॉर्ड
                </h2>
                <div className="max-h-[60vh] overflow-y-auto">
                  <EstimationTable setIsModalOpen={setIsModalOpen} />
                </div>
              </div>
            </div>
          )}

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

export default Estimation;
