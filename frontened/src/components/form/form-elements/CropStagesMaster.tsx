import { useFormik } from "formik";
import { useNavigate, useLocation } from "react-router-dom";
import * as Yup from "yup";
import Swal from "sweetalert2";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Input from "../input/InputField";
import { useState, useEffect } from "react";
import {
  insertCropCategoryMaster,
  updateCropCategoryMaster,
  uploadCropCategoryImage,
} from "../../../services/Common.tsx";

const validationSchema = Yup.object().shape({
  Crop_Category_Name: Yup.string().required("Category Name is required"),

  Add_By_User: Yup.string().required("Added By is required"),
  Update_By_User: Yup.string(),
  Is_Active: Yup.number().oneOf([0, 1], "Invalid status").required(),
});

export default function CropCategoryForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const mode: "add" | "edit" | "copy" = location?.state?.mode || "add";
  const passedData = location?.state?.data || null;

  const [existingImage, setExistingImage] = useState<string | null>(
    mode !== "add" ? passedData?.Crop_Category_Image || null : null
  );

  useEffect(() => {
    if (mode === "add") setExistingImage(null);
  }, [mode]);

  interface CropStagesFormValues {
    Crop_Stages_ID?: string; // Optional if new entry
    Crop_Category_Name: string;
    Sort_Order: number;
    Crop_Category_Image: File | null; // File object or null
    Add_By_User: string;
    Crop_Category_Description: string;
    Update_By_User: string;
    Is_Active: number; // 0 or 1
  }
  const formik = useFormik<CropStagesFormValues>({
    enableReinitialize: true,
    initialValues: {
      Crop_Stages_ID: passedData?.Crop_Stages_ID || "",
      Crop_Category_Name: passedData?.Crop_Category_Name || "",
      Sort_Order: passedData?.Sort_Order || 0,
      Crop_Category_Description: passedData?.Crop_Category_Description || "",
      Crop_Category_Image: null,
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
          Crop_Stages_ID: mode !== "copy" ? values.Crop_Stages_ID : undefined,
          Crop_Category_Name: values.Crop_Category_Name || "",
          Sort_Order: values.Sort_Order || 0,
          Crop_Category_Description: values.Crop_Category_Description || "",
          Add_By_User: values.Add_By_User,
          Update_By_User: values.Update_By_User,
          Is_Active: values.Is_Active,
          Crop_Category_Image: existingImage || null, // ✅ sirf string path jayega
        };

        if (mode === "edit") {
          await updateCropCategoryMaster(payload);
        } else {
          await insertCropCategoryMaster(payload);
        }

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
        navigate("/admin/Stages-Assignment-table");
      } catch (err) {
        console.error("❌ Error in onSubmit:", err);
        Swal.fire({
          icon: "warning",
          title: "Warning",
          text: "This category already exists. Please choose another.",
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
              ? "Edit Crop Stages"
              : mode === "copy"
              ? "Copy Crop Stages"
              : "Create Crop Stages"}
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
          {/* Category Name */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Crop_Category_Name"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चरण जोड़ें/Add Crop Stages{" "}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="Crop_Category_Name"
              name="Crop_Category_Name"
              value={formik.values.Crop_Category_Name}
              onChange={formik.handleChange}
              placeholder="Enter category name"
            />
            {formik.touched.Crop_Category_Name &&
              formik.errors.Crop_Category_Name && (
                <p className="text-red-500 text-sm">
                  {formik.errors.Crop_Category_Name}
                </p>
              )}
          </div>

          {/* Category Image */}
          <div className="form-group question_3566_70 qmk-selection p-4 bg-whiterounded shadow border border-black">
            <label
              htmlFor="Crop_Category_Image"
              className="text-lg font-semibold text-gray-800 form-label block mb-2"
            >
              फसल चरण की छवि /Crop Stage Image
            </label>

            <div className="flex items-center gap-2">
              {/* Hidden file input */}
              <input
                type="file"
                id="Crop_Category_Image"
                name="Crop_Category_Image"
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
                  const FILE_SIZE = 2 * 1024 * 1024; // 2 MB

                  if (!ALLOWED_TYPES.includes(file.type)) {
                    Swal.fire({
                      icon: "warning",
                      title: "Warning",
                      text: "Only JPG/PNG allowed",
                    });
                    return;
                  }

                  if (file.size > FILE_SIZE) {
                    Swal.fire({
                      icon: "warning",
                      title: "Warning",
                      text: "कृपया 2 MB तक की फ़ाइल ही चुनें। (Please choose a file up to 2 MB.)",
                    });
                    return;
                  }

                  const formData = new FormData();
                  formData.append("Crop_Category_Image", file);

                  try {
                    const res = await uploadCropCategoryImage(formData);
                    const uploadJson = res.data;

                    if (!uploadJson.success) {
                      throw new Error(uploadJson.message);
                    }

                    formik.setFieldValue("Crop_Category_Image", file);
                    setExistingImage(uploadJson.filePath);

                    Swal.fire({
                      icon: "success",
                      title: "Uploaded",
                      text: "इमेज सफलतापूर्वक अपलोड हो गई (Image Uploaded Successfully)",
                    });
                  } catch (err) {
                    console.error("❌ Upload failed:", err);
                    Swal.fire({
                      icon: "error",
                      title: "Error",
                      text: "अपलोड असफल रहा (Image Upload Failed)",
                    });
                  }
                }}
              />

              {/* Custom choose file button */}
              <label
                htmlFor="Crop_Category_Image"
                className="cursor-pointer bg-gray-200 text-gray-800 px-3 py-1 rounded border border-gray-400"
              >
                Choose File
              </label>

              {/* File name or placeholder text */}
              <span className="text-gray-600 text-sm truncate max-w-xs">
                {formik.values.Crop_Category_Image
                  ? formik.values.Crop_Category_Image.name
                  : mode !== "add" && existingImage
                  ? existingImage
                  : "No file chosen"}
              </span>
            </div>

            {formik.touched.Crop_Category_Image &&
              formik.errors.Crop_Category_Image && (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.Crop_Category_Image}
                </p>
              )}
          </div>

          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="Crop_Category_Description"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चरण का विवरण/Crop Stage Description
            </Label>
            <textarea
              id="Crop_Category_Description"
              name="Crop_Category_Description"
              placeholder="Enter crop stage description"
              value={formik.values.Crop_Category_Description}
              onChange={formik.handleChange}
              className="w-full border border-gray-300 rounded p-2 resize-none"
              rows={10}
              style={{
                maxHeight: "8.5em",
                overflowY: "auto",
              }}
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
