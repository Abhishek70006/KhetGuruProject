import { useFormik } from "formik";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { useNavigate, useLocation } from "react-router-dom";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Input from "../input/InputField";
import Select from "react-select";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  GetAllActiveCropMaster,
  GetAllActiveCropQuestionCategoryMaster,
  UpdateQuestionAnswerMaster,
  InsertQuestionAnswerMaster,
} from "../../../services/Common";

const validationSchema = Yup.object().shape({
  Crop_list_ID: Yup.number().required("Crop Name is required"),
  Crop_QuestionCategory_ID: Yup.number().required("Category Name is required"),

  Question_Text: Yup.string()
    .test("not-empty-quill", "Question is required", (value) => {
      if (!value) return false;
      const clean = value.replace(/<(.|\n)*?>/g, "").trim();
      return clean.length > 0;
    })
    .required("Question is required"),

  Answer_Text: Yup.string()
    .test("not-empty-quill", "Answer is required", (value) => {
      if (!value) return false;
      const clean = value.replace(/<(.|\n)*?>/g, "").trim();
      return clean.length > 0;
    })
    .required("Answer is required"),

  ImageUrl: Yup.string()
    .matches(
      /^(https?:\/\/)?(drive\.google\.com|docs\.google\.com)\/[^\s]+$/,
      "Only Google Drive links are allowed for Image"
    )
    .nullable()
    .notRequired(),

  VideoUrl: Yup.string()
    .matches(
      /^(https?:\/\/)?(drive\.google\.com|docs\.google\.com)\/[^\s]+$/,
      "Only Google Drive links are allowed for Video"
    )
    .nullable()
    .notRequired(),

  Add_By_User: Yup.string().required("Added By is required"),
  Update_By_User: Yup.string(),
  Is_Active: Yup.number()
    .oneOf([0, 1], "Invalid status")
    .required("Status is required"),
});

export default function CropQAMasterForm() {
  const [cropOptions, setCropOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  const mode: "add" | "edit" | "copy" = location?.state?.mode || "add";
  const passedData = location?.state?.data || null;

  const formik = useFormik({
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    validateOnMount: true,
    initialValues: {
      Crop_QuestionAnswer_ID: passedData?.Crop_QuestionAnswer_ID || "",
      Crop_list_ID: passedData?.Crop_list_ID || "",
      Crop_QuestionCategory_ID: passedData?.Crop_QuestionCategory_ID || "",
      Question_Text: passedData?.Question_Text || "",
      Answer_Text: passedData?.Answer_Text || "",
      ImageUrl: passedData?.ImageUrl || "",
      VideoUrl: passedData?.VideoUrl || "",
      Add_By_User: "GeeCom Admin",
      Update_By_User: "GeeCom Admin",
      Is_Active:
        typeof passedData?.Is_Active !== "undefined"
          ? Number(passedData?.Is_Active)
          : 1,
      Is_Addop: 0,
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        let confirm = { isConfirmed: true };

        if (mode === "edit") {
          confirm = await Swal.fire({
            title: "Are you sure?",
            text: "You want to submit this Crop FAQ.",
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

        let payload = { ...values };

        if (location?.state?.fromAddop) {
          payload.Is_Addop = 1;
        }

        if (mode === "copy") {
          delete payload.Crop_QuestionAnswer_ID;
        }

        if (mode === "edit") {
          await UpdateQuestionAnswerMaster(payload);
        } else {
          await InsertQuestionAnswerMaster(payload);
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
        navigate("/admin/FAQ-tables");
      } catch (err) {
        console.error("❌ Error:", err.response?.data || err.message);
        Swal.fire({
          icon: "error",
          title: "Failed",
          allowOutsideClick: false,
          text:
            err.response?.data?.message ||
            "Something went wrong. Check console.",
        });
      }
    },
  });

  useEffect(() => {
    const fetchCropsAndCategories = async () => {
      try {
        const cropRes = await GetAllActiveCropMaster();
        setCropOptions(
          cropRes.data.data.map((c) => ({
            value: c.Crop_list_ID,
            label: c.Crop_Name,
          }))
        );

        if (passedData?.Crop_list_ID) {
          const catRes = await GetAllActiveCropQuestionCategoryMaster(
            passedData.Crop_list_ID
          );
          setCategoryOptions(
            catRes.data.data.map((c) => ({
              value: c.Crop_QuestionCategory_ID,
              label:
                c.CropCategory?.Crop_Category_Name ||
                c.Crop_QuestionCategory_Name ||
                "Unknown",
            }))
          );

          formik.setFieldValue(
            "Crop_QuestionCategory_ID",
            passedData.Crop_QuestionCategory_ID
          );
          formik.setFieldValue("Crop_list_ID", passedData.Crop_list_ID);
        }
      } catch (error) {
        console.error("Dropdown Fetch Error:", error);
      }
    };

    fetchCropsAndCategories();
  }, [passedData]);

  const handleCropChange = async (cropId) => {
    formik.setFieldValue("Crop_list_ID", cropId);
    formik.setFieldValue("Crop_QuestionCategory_ID", "");

    try {
      const catRes = await GetAllActiveCropQuestionCategoryMaster(cropId);
      setCategoryOptions(
        catRes.data.data.map((c) => ({
          value: c.Crop_QuestionCategory_ID,
          label:
            c.CropCategory?.Crop_Category_Name ||
            c.Crop_QuestionCategory_Name ||
            "Unknown",
        }))
      );
    } catch (error) {
      console.error("Category Fetch Error:", error);
    }
  };

  return (
    <div>
      <ComponentCard
        title={
          <div
            style={{ backgroundColor: "#2F3E55" }}
            className="text-white px-6 py-4 rounded-t text-lg font-semibold"
          >
            {mode === "edit"
              ? "Edit Question - Answer (FAQ's)"
              : mode === "copy"
              ? "Copy Question - Answer (FAQ's)"
              : "Create Question - Answer (FAQ's)"}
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
                }, {}),
                true
              );
              return;
            }

            await formik.submitForm();
          }}
          className="space-y-6"
        >
          {/* Crop List */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Crop_list_ID"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चुनें/Select The Crop Name
              <span className="text-red-500">*</span>
            </Label>
            <Select
              name="Crop_list_ID"
              options={cropOptions}
              placeholder="Select Crop"
              value={cropOptions.find(
                (opt) => opt.value === formik.values.Crop_list_ID
              )}
              onChange={(opt) => handleCropChange(opt?.value)}
              onBlur={() => formik.setFieldTouched("Crop_list_ID", true)}
            />
            {formik.touched.Crop_list_ID && formik.errors.Crop_list_ID && (
              <div className="text-red-500 text-sm">
                {formik.errors.Crop_list_ID}
              </div>
            )}
          </div>

          {/* Question Category */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Crop_QuestionCategory_ID"
              className="text-lg font-semibold text-gray-800"
            >
              फसल चरण चुनें/Select Crop Stages{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Select
              name="Crop_QuestionCategory_ID"
              options={categoryOptions}
              placeholder="Select Category"
              value={categoryOptions.find(
                (opt) => opt.value === formik.values.Crop_QuestionCategory_ID
              )}
              onChange={(opt) =>
                formik.setFieldValue("Crop_QuestionCategory_ID", opt?.value)
              }
              onBlur={() =>
                formik.setFieldTouched("Crop_QuestionCategory_ID", true)
              }
            />
            {formik.touched.Crop_QuestionCategory_ID &&
              formik.errors.Crop_QuestionCategory_ID && (
                <div className="text-red-500 text-sm">
                  {formik.errors.Crop_QuestionCategory_ID}
                </div>
              )}
          </div>

          {/* Question Text */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Question_Text"
              className="text-lg font-semibold text-gray-800"
            >
              प्रश्न/Question <span className="text-red-500">*</span>
            </Label>
            <ReactQuill
              theme="snow"
              value={formik.values.Question_Text}
              onChange={(value) => formik.setFieldValue("Question_Text", value)}
              onBlur={() => formik.setFieldTouched("Question_Text", true)}
              className="custom-quill"
              placeholder="Type your question here..."
            />
            {formik.touched.Question_Text && formik.errors.Question_Text && (
              <div className="text-red-500 text-sm">
                {formik.errors.Question_Text}
              </div>
            )}
          </div>

          {/* Answer Text */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Answer_Text"
              className="text-lg font-semibold text-gray-800"
            >
              उत्तर/Answer <span className="text-red-500">*</span>
            </Label>
            <ReactQuill
              theme="snow"
              value={formik.values.Answer_Text}
              onChange={(value) => formik.setFieldValue("Answer_Text", value)}
              onBlur={() => formik.setFieldTouched("Answer_Text", true)}
              className="custom-quill-answer"
              placeholder="Type your answer here..."
            />
            {formik.touched.Answer_Text && formik.errors.Answer_Text && (
              <div className="text-red-500 text-sm">
                {formik.errors.Answer_Text}
              </div>
            )}
          </div>

          {/* Image URL */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="ImageUrl"
              className="text-lg font-semibold text-gray-800"
            >
              फ़ोटोग्राफ़ लिंक/Image Link
            </Label>
            <Input
              id="ImageUrl"
              name="ImageUrl"
              placeholder="Enter image URL"
              value={formik.values.ImageUrl}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </div>

          {/* Video URL */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="VideoUrl"
              className="text-lg font-semibold text-gray-800"
            >
              वीडियो लिंक/Video Link
            </Label>
            <Input
              id="VideoUrl"
              name="VideoUrl"
              placeholder="Enter video URL"
              value={formik.values.VideoUrl}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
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
