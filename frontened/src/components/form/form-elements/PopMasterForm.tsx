import { useFormik } from "formik";
import * as Yup from "yup";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useEffect, useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Input from "../input/InputField";
import Select from "react-select";

// ✅ Import services
import {
  GetAllActiveCropMaster,
  InsertPopDocument,
  UpdatePopDocument,
} from "../../../services/Common";

// ✅ Validation schema
const validationSchema = Yup.object().shape({
  Crop_list_ID: Yup.number().required("Crop selection is required"),
  Pop_Title: Yup.string()
    .required("POP Title is required")
    .max(150, "Maximum 150 characters allowed")
    .matches(
      /^[\u0900-\u097FA-Za-z\s]+$/,
      "POP Title must be in English or Hindi letters only"
    ),

  DocumentLink1: Yup.string()
    .required("DocumentLink1 is required")
    .test(
      "is-valid-link",
      "Must be a valid Google Drive PDF link",
      (value) =>
        !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
    ),
  DocumentLink2: Yup.string().test(
    "is-valid-link",
    "Must be a valid Google Drive PDF link",
    (value) => !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
  ),
  DocumentLink3: Yup.string().test(
    "is-valid-link",
    "Must be a valid Google Drive PDF link",
    (value) => !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
  ),
  VideoLink1: Yup.string()
    .required("VideoLink1 is required")
    .test(
      "is-valid-link",
      "Must be a valid Google Drive video link",
      (value) =>
        !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
    ),
  VideoLink2: Yup.string().test(
    "is-valid-link",
    "Must be a valid Google Drive video link",
    (value) => !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
  ),
  ImageLink1: Yup.string()
    .required("ImageLink1 is required")
    .test(
      "is-valid-link",
      "Must be a valid Google Drive image link",
      (value) =>
        !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
    ),
  ImageLink2: Yup.string().test(
    "is-valid-link",
    "Must be a valid Google Drive image link",
    (value) => !value || /^(https:\/\/drive\.google\.com\/[^\s]+)$/.test(value)
  ),
});

export default function PopMasterForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const mode = location?.state?.mode || "add";
  const passedData = location?.state?.data || null;

  interface Crop {
    Crop_list_ID: string;
    Crop_Name: string;
  }

  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);

  const cropOptions = crops.map((c: Crop) => ({
    value: c.Crop_list_ID,
    label: c.Crop_Name,
  }));

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      Pop_ID: mode === "edit" && passedData ? passedData.Pop_ID : "",
      Crop_list_ID: "",
      Pop_Title: "",
      DocumentLink1: "",
      DocumentLink2: "",
      DocumentLink3: "",
      VideoLink1: "",
      VideoLink2: "",
      ImageLink1: "",
      ImageLink2: "",
      Add_By_User: "GeeCom Admin",
      Update_By_User: "GeeCom Admin",
      Is_Active: 1,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (mode === "edit") {
          const confirm = await Swal.fire({
            title: "Are you sure?",
            text: "You want to update this POP.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Update",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            allowOutsideClick: false,
          });
          if (!confirm.isConfirmed) return;
        }

        // Build payload
        const payload: any = {
          Pop_ID: mode === "edit" ? Number(values.Pop_ID) : null,
          Crop_list_ID: values.Crop_list_ID
            ? Number(values.Crop_list_ID)
            : null,
          Pop_Title: values.Pop_Title || null,
          DocumentLink1: values.DocumentLink1 || null,
          DocumentLink2: values.DocumentLink2 || null,
          DocumentLink3: values.DocumentLink3 || null,
          VideoLink1: values.VideoLink1 || null,
          VideoLink2: values.VideoLink2 || null,
          ImageLink1: values.ImageLink1 || null,
          ImageLink2: values.ImageLink2 || null,
          Add_By_User: "GeeCom Admin",
          Update_By_User: "GeeCom Admin",
          mode: mode === "edit" ? "update" : "insert",
          Is_Active: 1,
        };

        if (mode === "edit" && !payload.Pop_ID) {
          throw new Error("Pop_ID is required for updates");
        }

        // Call backend
        let response;
        if (mode === "edit") {
          response = await UpdatePopDocument(payload);
        } else {
          response = await InsertPopDocument(payload);
        }

        if (response.data.success) {
          await Swal.fire({
            title: mode === "edit" ? "Updated" : "Created",
            text:
              mode === "edit"
                ? "The POP has been updated successfully."
                : "The POP has been created successfully.",
            icon: "success",
            allowOutsideClick: false,
          });
          navigate("/admin/pop-master-table");
        } else {
          throw new Error(response.data.message || "Something went wrong");
        }
      } catch (err: any) {
        console.error(err);
        Swal.fire(
          "Error",
          err?.response?.data?.message ||
            err?.message ||
            "Something went wrong",
          "error"
        );
      }
    },
  });

  // ✅ Fetch crops + populate form from passedData
  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const res = await GetAllActiveCropMaster();
        if (res.data.success) setCrops(res.data.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch crops", "error");
      }
    };

    const setFormValuesFromPassedData = () => {
      if ((mode === "edit" || mode === "copy") && passedData) {
        // Ensure Pop_ID is properly set for edit mode
        const popId = mode === "edit" ? Number(passedData.Pop_ID) : "";
        formik.setValues({
          Pop_ID: popId,
          Crop_list_ID: passedData.Crop_list_ID,
          Pop_Title: passedData.Pop_Title,
          DocumentLink1: passedData.DocumentLink1 || "",
          DocumentLink2: passedData.DocumentLink2 || "",
          DocumentLink3: passedData.DocumentLink3 || "",
          VideoLink1: passedData.VideoLink1 || "",
          VideoLink2: passedData.VideoLink2 || "",
          ImageLink1: passedData.ImageLink1 || "",
          ImageLink2: passedData.ImageLink2 || "",
          Add_By_User: "GeeCom Admin",
          Update_By_User: "GeeCom Admin",
          Is_Active: Number(passedData.Is_Active),
        });
      }
      setLoading(false);
    };

    fetchCrops();
    setFormValuesFromPassedData();
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <ComponentCard
        title={
          <div className="text-white px-6 py-4 rounded-t text-lg font-semibold bg-gray-800">
            {mode === "edit"
              ? "Edit POP Master"
              : mode === "copy"
              ? "Copy POP Master"
              : "Create POP Master"}
          </div>
        }
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const errors = await formik.validateForm();
            if (Object.keys(errors).length > 0) {
              const firstErrorMsg = Object.values(errors)[0];
              await Swal.fire({
                title: "Validation Error",
                text: String(firstErrorMsg),
                icon: "warning",
                confirmButtonText: "OK",
                allowOutsideClick: false,
              });
              formik.setTouched(
                Object.keys(formik.values).reduce((acc, key) => {
                  acc[key] = true;
                  return acc;
                }, {} as any)
              );
            } else {
              await formik.submitForm();
            }
          }}
          className="space-y-6"
        >
          {/* Crop Dropdown */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="Crop_list_ID"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चुनें/Select The Crop Name{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Select
              id="Crop_list_ID"
              name="Crop_list_ID"
              options={cropOptions}
              value={cropOptions.find(
                (option: any) => option.value === formik.values.Crop_list_ID
              )}
              onChange={(selected: any) => {
                formik.setFieldValue("Crop_list_ID", selected?.value);
              }}
              placeholder="फ़सल चुनें (Select Crop Name)"
            />
            {formik.touched.Crop_list_ID && formik.errors.Crop_list_ID && (
              <p className="text-red-500 text-sm">
                {formik.errors.Crop_list_ID}
              </p>
            )}
          </div>

          {/* POP Title */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="Pop_Title"
              className="text-lg font-semibold text-gray-800"
            >
              पीओपी शीर्षक / POP Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="Pop_Title"
              name="Pop_Title"
              placeholder="पीओपी शीर्षक दर्ज करें (Enter POP title)"
              value={formik.values.Pop_Title}
              onChange={formik.handleChange}
            />
            {formik.touched.Pop_Title && formik.errors.Pop_Title && (
              <p className="text-red-500 text-sm">{formik.errors.Pop_Title}</p>
            )}
          </div>

          {/* Links */}
          {[
            {
              key: "DocumentLink1",
              label: "दस्तावेज़ लिंक 1 / Document Link 1",
              required: true,
              type: "doc",
            },
            {
              key: "DocumentLink2",
              label: "दस्तावेज़ लिंक 2 / Document Link 2",
              required: false,
              type: "doc",
            },
            {
              key: "DocumentLink3",
              label: "दस्तावेज़ लिंक 3 / Document Link 3",
              required: false,
              type: "doc",
            },
            {
              key: "VideoLink1",
              label: "वीडियो लिंक 1 / Video Link 1",
              required: true,
              type: "video",
            },
            {
              key: "VideoLink2",
              label: "वीडियो लिंक 2 / Video Link 2",
              required: false,
              type: "video",
            },
            {
              key: "ImageLink1",
              label: "फोटोग्राफ लिंक / Image Link 1",
              required: true,
              type: "image",
            },
            {
              key: "ImageLink2",
              label: "फोटोग्राफ लिंक / Image Link 2",
              required: false,
              type: "image",
            },
          ].map((field) => {
            let bgClass = "";
            if (field.type === "doc") bgClass = "bg-cyan-100";
            else if (field.type === "video") bgClass = "bg-orange-100";
            else if (field.type === "image") bgClass = "bg-purple-100";

            return (
              <div
                key={field.key}
                className={`p-4 rounded shadow-lg border border-black space-y-2 ${bgClass}`}
              >
                <Label
                  className="text-lg font-semibold text-gray-800"
                  htmlFor={field.key}
                >
                  {field.label}{" "}
                  {field.required && <span className="text-red-500">*</span>}
                </Label>

                <Input
                  id={field.key}
                  name={field.key}
                  placeholder="गूगल ड्राइव लिंक दर्ज करें (Enter Google Drive link)"
                  value={formik.values[field.key]}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />

                {/* ✅ Error Message */}
                {formik.touched[field.key] && formik.errors[field.key] && (
                  <p className="text-red-500 text-sm">
                    {formik.errors[field.key]}
                  </p>
                )}
              </div>
            );
          })}

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              {mode === "edit"
                ? "Update"
                : mode === "copy"
                ? "Copy & Submit"
                : "Submit"}
            </button>
          </div>
        </form>
      </ComponentCard>
      <div className="py-4 text-center text-lg text-gray-800">
        Powered by{" "}
        <span className="font-semibold text-black">GeeCom India</span>
        <br />
        <span className="font-semibold text-black text-gray-600">
          {" "}
          © Copyright {new Date().getFullYear()}
        </span>
      </div>
    </div>
  );
}
