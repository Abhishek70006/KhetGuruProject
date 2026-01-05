import { useFormik } from "formik";
import { useLocation, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import Swal from "sweetalert2";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Input from "../input/InputField";
import Select from "react-select";
import { useState, useEffect } from "react";
import {
  insertCropMaster,
  updateCropMaster,
  fetchActiveCropProducts,
  uploadCropImage,
} from "../../../services/Common.tsx";

const validationSchema = Yup.object().shape({
  Crop_Name: Yup.string().required("Crop Name is required"),
  Crop_Description: Yup.string().nullable().notRequired(),
  Add_By_User: Yup.string().required("Added By is required"),
  Update_By_User: Yup.string(),
  Is_Active: Yup.number()
    .oneOf([0, 1], "Invalid status")
    .required("Status is required"),
});

export default function CropMasterForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const mode: "add" | "edit" | "copy" = location?.state?.mode || "add";
  const passedData = location?.state?.data || null;

  const [cropOptions, setCropOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [existingImage, setExistingImage] = useState<string | null>(
    mode !== "add" ? passedData?.Crop_Image || null : null
  );

  useEffect(() => {
    const loadCrops = async () => {
      try {
        const res = await fetchActiveCropProducts();
        const options = res.data.data.map((crop) => ({
          value: crop.Crop_ID.toString(), // convert number → string,
          label: crop.Crop_Name,
        }));
        setCropOptions(options);
      } catch (err) {
        console.error("Error fetching crops:", err);
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: "Could not fetch crop products",
        });
      }
    };
    loadCrops();
  }, []);

  // Reset image only in ADD mode
  useEffect(() => {
    if (mode === "add") {
      setExistingImage(null);
    }
  }, [mode]);

  interface CropFormValues {
    Crop_list_ID: string;
    Crop_ID: string;
    Crop_Name: string;
    Crop_Image: File | null;
    Crop_Description: string;
    Add_By_User: string;
    Update_By_User: string;
    Is_Active: number;
  }
  const formik = useFormik<CropFormValues>({
    enableReinitialize: true,
    initialValues: {
      Crop_list_ID: passedData?.Crop_list_ID || "",
      Crop_ID: passedData?.Crop_ID ? passedData.Crop_ID.toString() : "",
      Crop_Name: passedData?.Crop_Name || "",
      Crop_Image: null,
      Crop_Description: passedData?.Crop_Description || "",
      Add_By_User: "GeeCom Admin",
      Update_By_User: "GeeCom Admin",
      Is_Active:
        typeof passedData?.Is_Active !== "undefined"
          ? Number(passedData?.Is_Active)
          : 1,
    },

    validationSchema,

    onSubmit: async (values, { resetForm }) => {
      try {
        let confirm = { isConfirmed: true };
        if (mode === "edit") {
          confirm = await Swal.fire({
            title: "Are you sure?",
            text: "You want to update this Crop.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Update",
            cancelButtonText: "Cancel",
            cancelButtonColor: "#d33",
            confirmButtonColor: "#3085d6",
            allowOutsideClick: false,
          });
        }
        if (!confirm.isConfirmed) return;

        // ✅ JSON payload banayenge (FormData nahi)
        const payload = {
          Crop_list_ID: mode !== "copy" ? values.Crop_list_ID : undefined,
          Crop_Name: values.Crop_Name || "",
          Crop_ID: values.Crop_ID || "",
          Crop_Description: values.Crop_Description || "",
          Add_By_User: values.Add_By_User,
          Update_By_User: values.Update_By_User,
          Is_Active: values.Is_Active,
          Crop_Image: existingImage || null, // ✅ filePath string
        };

        // Call API
        if (mode === "edit") await updateCropMaster(payload);
        else await insertCropMaster(payload);

        await Swal.fire({
          icon: "success",
          title:
            mode === "edit"
              ? "Updated"
              : mode === "copy"
              ? "Copied"
              : "Created",
          allowOutsideClick: false,
          text:
            mode === "edit"
              ? "The data has been updated successfully."
              : mode === "copy"
              ? "The data has been copied successfully."
              : "The data has been created successfully.",
        });

        resetForm();
        navigate("/admin/crop-master-table");
      } catch (err: Error | unknown) {
        console.error("❌ Error in onSubmit:", err);
        Swal.fire({
          icon: "warning",
          title: "Warning",
          text: "यह फसल पहले से मौजूद है, कृपया दूसरी फसल चुनें। (This crop already exists, please select another crop.)",
          allowOutsideClick: false,
        });
      }
    },
  });

  return (
    <div>
      <ComponentCard
        title={
          <div className="text-white px-6 py-4 rounded-t text-lg font-semibold bg-gray-800">
            {mode === "edit"
              ? "Edit Crop Master"
              : mode === "copy"
              ? "Copy Crop Master"
              : "Create Crop Master"}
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
                allowOutsideClick: false,
              });
              formik.setTouched(
                Object.keys(formik.values).reduce((acc, key) => {
                  acc[key] = true;
                  return acc;
                }, {} as Record<string, boolean>)
              );
            } else {
              await formik.submitForm();
            }
          }}
          className="space-y-6"
        >
          {/* Crop Name */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Crop_ID"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चुनें/Select The Crop Name
              <span className="text-red-500">*</span>
            </Label>
            <Select
              id="Crop_ID"
              name="Crop_ID"
              options={cropOptions}
              value={cropOptions.find(
                (option) => option.value === formik.values.Crop_ID
              )}
              onChange={(selected: { value: string; label: string } | null) => {
                formik.setFieldValue("Crop_ID", selected?.value || "");
                formik.setFieldValue("Crop_Name", selected?.label || "");
              }}
              placeholder="Select Crop Name"
            />
            {formik.touched.Crop_Name && formik.errors.Crop_Name && (
              <p className="text-red-500 text-sm">{formik.errors.Crop_Name}</p>
            )}
          </div>
          {/* Crop Image */}
          <div className="form-group question_3566_70 qmk-selection p-4 bg-white-100 rounded shadow border border-black">
            <label
              className="form-label block mb-2"
              htmlFor="Crop_Image"
              className="text-lg font-semibold text-gray-800"
            >
              फसल की छवि / Crop Image
            </label>

            <div className="flex items-center gap-2">
              {/* Hidden file input */}
              <input
                type="file"
                id="Crop_Image"
                name="Crop_Image"
                accept=".png,.jpg,.jpeg"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  const ALLOWED_TYPES = [
                    "image/png",
                    "image/jpeg",
                    "image/jpg",
                  ];
                  const FILE_SIZE = 5 * 1024 * 1024; // 5MB

                  if (!ALLOWED_TYPES.includes(file.type)) {
                    Swal.fire({
                      icon: "warning",
                      title: "Warning",
                      text: "Only JPG/PNG allowed | सिर्फ JPG/PNG format की image allow है",
                    });
                    return;
                  }

                  if (file.size > FILE_SIZE) {
                    Swal.fire({
                      icon: "warning",
                      title: "Warning",
                      text: "कृपया 5 MB तक की फ़ाइल ही चुनें। (Please choose a file up to 5 MB.)",
                    });
                    return;
                  }

                  // ✅ Upload API call
                  const formData = new FormData();
                  formData.append("Crop_Image", file);

                  try {
                    const res = await uploadCropImage(formData);
                    const uploadJson = res.data;

                    if (!uploadJson.success) {
                      throw new Error(
                        uploadJson.message || "Image upload failed"
                      );
                    }

                    formik.setFieldValue("Crop_Image", file);
                    setExistingImage(uploadJson.filePath); // ✅ filePath save

                    Swal.fire({
                      icon: "success",
                      title: "Success",
                      text: "इमेज सफलतापूर्वक अपलोड हो गई (Image Uploaded Successfully)",
                      confirmButtonColor: "#3085d6",
                    });
                  } catch (err) {
                    console.error("❌ Upload failed:", err);
                    Swal.fire({
                      icon: "error",
                      title: "Error",
                      text: "❌ Upload failed | ⚠ अपलोड असफल रहा",
                    });
                  }
                }}
              />

              {/* Custom choose file button */}
              <label
                htmlFor="Crop_Image"
                className="cursor-pointer bg-gray-200 text-gray-800 px-3 py-1 rounded border border-gray-400"
              >
                Choose File
              </label>

              {/* Static text (like native input shows) */}
              <span className="text-gray-600 text-sm truncate max-w-xs">
                {formik.values.Crop_Image
                  ? formik.values.Crop_Image.name
                  : mode !== "add" && existingImage
                  ? existingImage
                  : "No file chosen"}
              </span>
            </div>
          </div>

          {/* Crop Description */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="Crop_Description"
              className="text-lg font-semibold text-gray-800"
            >
              फसल का विवरण/Crop Description
            </Label>
            <Input
              id="Crop_Description"
              name="Crop_Description"
              placeholder="Enter crop description"
              value={formik.values.Crop_Description}
              onChange={formik.handleChange}
            />
          </div>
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

      {/* Footer */}
      {/* Footer */}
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
