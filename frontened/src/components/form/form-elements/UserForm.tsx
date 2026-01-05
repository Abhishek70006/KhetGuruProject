import { useFormik } from "formik";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import * as Yup from "yup";
import Swal from "sweetalert2";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Input from "../input/InputField";
import React, { useMemo } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  UploadBulkUsers,
  CreateUser,
  UpdateUser,
} from "../../../services/Common";

const validationSchema = Yup.object().shape({
  User_Name: Yup.string().when("Excel_Upload_Reference", {
    is: (file) => !file,
    then: (schema) => schema.required("User Name is required"),
  }),
  Mobile_Number: Yup.string().when("Excel_Upload_Reference", {
    is: (file) => !file,
    then: (schema) => schema.required("Mobile Number is required"),
  }),
  Email_ID: Yup.string().email("Invalid email"),
  Father_Name: Yup.string().required("Enter Husband/Father Name"),
  Is_Active: Yup.number()
    .oneOf([0, 1], "Invalid status")
    .when("Excel_Upload_Reference", {
      is: (file) => !file,
      then: (schema) => schema.required("Status is required"),
    }),
  Add_By_User: Yup.string().when("Excel_Upload_Reference", {
    is: (file) => !file,
    then: (schema) => schema.required("Added By is required"),
  }),
});
const generateRandomPIN = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

export default function UserMasterForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const mode = location?.state?.mode || "add";
  const passedData = location?.state?.data || null;

  const allowedTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const [showPin, setShowPin] = useState(false);

  // Random PIN सिर्फ एक बार generate होगा
  const randomPin = useMemo(() => generateRandomPIN(), []);

  // ✅ अब initialValues stable रहेंगे
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      User_ID: passedData?.User_ID || "",
      User_Name: passedData?.User_Name || "",
      Mobile_Number: passedData?.Mobile_Number || "",
      Father_Name: passedData?.Father_Name || "",
      Village_Town_City: passedData?.Village_Town_City || "",
      Pin_Code: passedData?.Pin_Code || "",
      Email_ID: passedData?.Email_ID || "",
      User_Pin: passedData?.User_Pin || "",
      Role_ID: passedData?.Role_ID || 1,
      WhatsApp_Number: passedData?.WhatsApp_Number || "",
      Max_Image_Allowed: passedData?.Max_Image_Allowed || 1,
      Excel_Upload_Reference: null,
      Is_Active:
        typeof passedData?.Is_Active !== "undefined"
          ? Number(passedData?.Is_Active)
          : 1,
      Add_By_User: "GeeCom Admin",
      Update_By_User: "GeeCom Admin",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        // ✅ If User_Pin is empty, assign a random PIN
        if (!values.User_Pin || values.User_Pin.trim() === "") {
          values.User_Pin = randomPin;
        }

        let confirm = { isConfirmed: true };
        if (mode === "edit") {
          confirm = await Swal.fire({
            title: "Are you sure?",
            text: "You want to update this User/Farmer.",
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

        if (values.Excel_Upload_Reference) {
          const response = await UploadBulkUsers(values.Excel_Upload_Reference);
          await Swal.fire({
            icon: "success",
            title: "Success",
            text: response.data.message || "Bulk users uploaded successfully!",
            allowOutsideClick: false,
          });
          resetForm();
          navigate("/admin/User-tables");
        } else {
          if (mode === "edit") {
            await UpdateUser(values);
          } else {
            await CreateUser(values);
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
                ? "Farmer data has been copied successfully."
                : "Farmer has been Registered successfully.",
          });

          resetForm();
          navigate("/admin/User-tables");
        }
      } catch (err) {
        console.error("Error:", err);
        Swal.fire({
          icon: "warning",
          title: "Failed",
          allowOutsideClick: false,
          text: err.response?.data?.message || "Something went wrong.",
        });
      }
    },
  });

  const handleExcelFileChange = async (event, formik, navigate) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    // File validation
    if (!allowedTypes.includes(file.type)) {
      Swal.fire({
        icon: "error",
        title: "Invalid File",
        text: "Only Excel files (.xlsx, .xls) are allowed.",
        allowOutsideClick: false,
      });
      event.target.value = "";
      formik.setFieldValue("Excel_Upload_Reference", null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      Swal.fire({
        icon: "error",
        title: "File Too Large",
        text: "File size should be under 5MB.",
        allowOutsideClick: false,
      });
      event.target.value = "";
      formik.setFieldValue("Excel_Upload_Reference", null);
      return;
    }

    // Confirmation popup
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to upload "${file.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Upload",
      cancelButtonText: "Cancel",
      allowOutsideClick: false,
    });

    if (!confirm.isConfirmed) {
      event.target.value = "";
      formik.setFieldValue("Excel_Upload_Reference", null);
      return;
    }

    // Set file for upload
    formik.setFieldValue("Excel_Upload_Reference", file);

    try {
      const response = await UploadBulkUsers(file);
      await Swal.fire({
        icon: "success",
        title: "Success",
        text: response.data.message || "Bulk users uploaded successfully!",
        allowOutsideClick: false,
      });

      formik.resetForm();
      navigate("/admin/User-tables");
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Failed",
        allowOutsideClick: false,
        text:
          error.response?.data?.message ||
          "Something went wrong while uploading Excel",
      });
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
              ? "Edit User/Farmer Information"
              : mode === "copy"
              ? "Copy User/Farmer Information"
              : "Add User/Farmer Information"}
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
          {/* User Name */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="User_Name"
              className="text-lg font-semibold text-gray-800"
            >
              किसान का नाम / Farmer Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="User_Name"
              name="User_Name"
              placeholder="Enter valid user name"
              value={formik.values.User_Name}
              onChange={formik.handleChange}
            />
            {formik.errors.User_Name && formik.touched.User_Name && (
              <p className="text-red-500 text-sm">{formik.errors.User_Name}</p>
            )}
          </div>

          {/* Mobile Number */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="Mobile_Number"
              className="text-lg font-semibold text-gray-800"
            >
              मोबाइल नंबर / Mobile Number
              <span className="text-red-500">*</span>{" "}
            </Label>
            <Input
              type="text"
              id="Mobile_Number"
              name="Mobile_Number"
              value={formik.values.Mobile_Number}
              onChange={(e) => {
                const val = e.target.value;
                if (/^$|^[6-9]\d{0,9}$/.test(val)) {
                  formik.handleChange(e);
                }
              }}
              maxLength={10}
              placeholder="Enter 10-digit mobile number"
              className="appearance-none"
            />
            {formik.errors.Mobile_Number && formik.touched.Mobile_Number && (
              <p className="text-red-500 text-sm">
                {formik.errors.Mobile_Number}
              </p>
            )}
          </div>

          {/* Father Name */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Father_Name"
              className="text-lg font-semibold text-gray-800"
            >
              पिता/पति का नाम Father/Husband Name
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="Father_Name"
              name="Father_Name"
              placeholder="Enter user's father name"
              value={formik.values.Father_Name}
              onChange={formik.handleChange}
            />
            {formik.errors.Father_Name && formik.touched.Father_Name && (
              <p className="text-red-500 text-sm">
                {formik.errors.Father_Name}
              </p>
            )}
          </div>

          {/* Email ID */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Email_ID"
              className="text-lg font-semibold text-gray-800"
            >
              ईमेल आईडी / Email ID{" "}
              {/* <HelpPopover text="Enter email ID (optional)" /> */}
            </Label>
            <Input
              id="Email_ID"
              name="Email_ID"
              placeholder="Enter valid user's email id"
              value={formik.values.Email_ID}
              onChange={formik.handleChange}
            />
          </div>

          {/* User PIN */}
          {/* User PIN */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2 relative">
            <Label
              htmlFor="User_Pin"
              className="text-lg font-semibold text-gray-800"
            >
              पिन / User PIN
            </Label>

            <div className="relative">
              <Input
                type={showPin ? "text" : "password"} // 👁 Toggle होगा
                id="User_Pin"
                name="User_Pin"
                value={formik.values.User_Pin}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d{0,4}$/.test(val)) {
                    formik.handleChange(e);
                  }
                }}
                maxLength={4}
                placeholder="Enter 4-6 digit PIN (leave blank for random)"
                className="appearance-none pr-10"
              />

              {/* 👁 Toggle Button */}
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded focus:outline-none"
                aria-label={showPin ? "Hide PIN" : "Show PIN"}
                title={showPin ? "Hide PIN" : "Show PIN"}
              >
                {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {formik.errors.User_Pin && formik.touched.User_Pin && (
              <p className="text-red-500 text-sm">{formik.errors.User_Pin}</p>
            )}
          </div>

          {/* Submit Button */}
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
