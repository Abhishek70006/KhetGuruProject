import { useFormik } from "formik";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";

import Select from "react-select";
import Swal from "sweetalert2";
import { useNavigate, useLocation } from "react-router-dom";
import {
  insertCropQuestionCategory,
  updateCropQuestionCategory,
  GetAllActiveCropMaster,
  GetAllCropCategoriesInQuestions,
} from "../../../services/Common";

const validationSchema = Yup.object().shape({
  //Crop_Category_Name: Yup.string().required("Category name is required"),
  Crop_list_ID: Yup.number().required("Crop Name is required"),
  Crop_Stages_ID: Yup.array()
    .min(1, "At least one category must be selected")
    .required("Category is required"),
  Add_By_User: Yup.string().required("Added By is required"),
  Update_By_User: Yup.string(),
  Is_Active: Yup.number()
    .oneOf([0, 1], "Invalid status")
    .required("Status is required"),
});

export default function CropQuestionCategoryForm() {
  const [cropOptions, setCropOptions] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const mode: "add" | "edit" | "copy" = location?.state?.mode || "add";
  const passedData = location?.state?.data || null;
  const [categoryOptions, setCategoryOptions] = useState([]);

  // ✅ Fetch dropdown options
  useEffect(() => {
    GetAllActiveCropMaster()
      .then((res) => {
        if (res.data?.success) {
          const options = res.data.data.map((crop) => ({
            value: crop.Crop_list_ID,
            label: crop.Crop_Name,
          }));
          setCropOptions(options);
        }
      })
      .catch((err) => console.error("Failed to fetch crops:", err));
  }, []);

  // ✅ Fetch Categories
  useEffect(() => {
    GetAllCropCategoriesInQuestions()
      .then((res) => {
        if (res.data?.success) {
          const options = res.data.data.map((c) => ({
            value: c.Crop_Stages_ID,
            label: c.Crop_Category_Name,
          }));
          setCategoryOptions(options);
        }
      })
      .catch((err) => console.error("Failed to fetch categories:", err));
  }, []);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      Crop_QuestionCategory_ID: passedData?.Crop_QuestionCategory_ID || "",
      Crop_list_ID: passedData?.Crop_list_ID || "",
      // Crop_Category_Name: passedData?.Crop_Category_Name || "",
      // Crop_Stages_ID: passedData?.Crop_Stages_ID || "", // NEW

      Crop_Stages_ID: passedData?.Crop_Stages_ID
        ? [passedData.Crop_Stages_ID] // convert old single value to array
        : [], // default empty array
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

        // ✅ Prepare payload
        let payloadArray = values.Crop_Stages_ID.map((stageId) => ({
          Crop_list_ID: values.Crop_list_ID,
          Crop_Stages_ID: stageId,
          Add_By_User: values.Add_By_User,
          Update_By_User: values.Update_By_User,
          Is_Active: values.Is_Active,
        }));

        if (mode === "edit") {
          // probably edit should update single record, not bulk
          await updateCropQuestionCategory({
            ...values,
            Crop_Stages_ID: values.Crop_Stages_ID[0], // first category
          });
        } else {
          // bulk insert API call
          await insertCropQuestionCategory(payloadArray);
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
        navigate("/admin/crop-question-category-table");
      } catch (err: any) {
        console.error("❌ Error:", err.response?.data || err.message);
        Swal.fire({
          icon: "warning",
          title: "Warning",
          allowOutsideClick: false,
          text:
            err.response?.data?.message ||
            "Something went wrong. Check console.",
        });
      }
    },
  });

  return (
    <div>
      <ComponentCard
        title={
          <div
            style={{ backgroundColor: "#2F3E55" }}
            className="text-white px-6 py-4 rounded-t text-lg font-semibold"
          >
            {mode === "edit"
              ? "Edit Crop Stage Assignment"
              : mode === "copy"
              ? "Copy Crop Stage Assignment"
              : "Create Crop Stage Assignment"}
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
          {/* Crop Dropdown */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label className="text-lg font-semibold text-gray-800">
              फसल चुनें/Select The Crop Name{" "}
              {/* <HelpPopover text="Select the crop this category belongs to" /> */}
              <span className="text-red-500">*</span>
            </Label>
            <Select
              name="Crop_list_ID"
              options={cropOptions}
              placeholder="Select Crop"
              isSearchable
              value={cropOptions.find(
                (opt) => opt.value === formik.values.Crop_list_ID
              )}
              onChange={(opt) =>
                formik.setFieldValue("Crop_list_ID", opt?.value)
              }
            />
            {formik.touched.Crop_list_ID && formik.errors.Crop_list_ID && (
              <p className="text-red-500 text-sm">
                {formik.errors.Crop_list_ID}
              </p>
            )}
          </div>

          {/* Category Name */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Crop_Category_Name"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चरण चुनें/Select Crop Stages{" "}
              {/* <HelpPopover text="Enter the question category name" /> */}
              <span className="text-red-500">*</span>
            </Label>
            <Select
              name="Crop_Category_Name"
              options={categoryOptions}
              placeholder="Select Categories"
              isSearchable
              isMulti // ✅ allow multiple select
              value={categoryOptions.filter((opt) =>
                formik.values.Crop_Stages_ID.includes(opt.value)
              )}
              onChange={(selected) =>
                formik.setFieldValue(
                  "Crop_Stages_ID",
                  selected ? selected.map((opt) => opt.value) : []
                )
              }
            />
            {formik.touched.Crop_Category_Name &&
              formik.errors.Crop_Category_Name && (
                <p className="text-red-500 text-sm">
                  {formik.errors.Crop_Category_Name}
                </p>
              )}
          </div>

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
      {/* 🔹 Footer Section (Powered by) */}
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
