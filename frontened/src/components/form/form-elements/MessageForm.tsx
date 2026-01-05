import { useFormik } from "formik";
import * as Yup from "yup";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Input from "../input/InputField";
import Swal from "sweetalert2";
import { useNavigate, useLocation } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  InsertMasterMessage,
  UpdateMasterMessage,
} from "../../../services/Common";

const validationSchema = Yup.object().shape({
  Subject: Yup.string().trim().required("Subject is required"),
  Message_Text: Yup.string().test(
    "not-empty",
    "Message Text is required",
    (value) => {
      if (!value) return false;
      const clean = value.replace(/<(.|\n)*?>/g, "").trim();
      return clean.length > 0;
    }
  ),
  Add_By_User: Yup.string().required("Added By is required"),
  Update_By_User: Yup.string(),
  Is_Active: Yup.number()
    .oneOf([0, 1], "Invalid status")
    .required("Status is required"),
});

export default function MasterMessageForm() {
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
      Message_ID: passedData?.Message_ID || "",
      Org_Code: passedData?.Org_Code || "",
      Subject: passedData?.Subject || "",
      Message_Text: passedData?.Message_Text || "",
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
            text: "You want to update this Message.",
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
        if (mode === "copy") {
          delete payload.Message_ID;
        }

        // ✅ Call services instead of axios.post
        if (mode === "edit") {
          await UpdateMasterMessage(payload);
        } else {
          await InsertMasterMessage(payload);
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
        navigate("/admin/message/list");
      } catch (err: any) {
        console.error("❌ Error:", err.response?.data || err.message);

        Swal.fire({
          icon: "error",
          title: "Failed",
          text:
            err.response?.data?.message ||
            "Something went wrong. Check console.",
          confirmButtonColor: "#d33",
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
              ? "Edit Message"
              : mode === "copy"
              ? "Copy Message"
              : "Create Message"}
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
          {/* Subject */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Subject"
              className="text-lg font-semibold text-gray-800"
            >
              विषय/Subject<span className="text-red-500">*</span>
            </Label>
            <Input
              id="Subject"
              name="Subject"
              placeholder="Enter subject"
              value={formik.values.Subject}
              onChange={formik.handleChange}
            />
            {formik.touched.Subject && formik.errors.Subject && (
              <p className="text-red-500 text-sm">{formik.errors.Subject}</p>
            )}
          </div>

          {/* Message Text */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            {" "}
            <Label
              htmlFor="Message_Text"
              className="text-lg font-semibold text-gray-800"
            >
              संदेश पाठ/Message Text<span className="text-red-500">*</span>
            </Label>
            <ReactQuill
              theme="snow"
              value={formik.values.Message_Text}
              onChange={(value) => formik.setFieldValue("Message_Text", value)}
              className="custom-quill-message"
              placeholder="Enter message text"
            />
            {formik.touched.Message_Text && formik.errors.Message_Text && (
              <div className="text-red-500 text-sm">
                {formik.errors.Message_Text}
              </div>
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
