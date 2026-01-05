import { useFormik } from "formik";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Select from "react-select";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

// ✅ Import services
import {
  GetAllActiveMasterMessage,
  GetAllActiveUsers,
  SendMessageToUsers,
} from "../../../services/Common";

const validationSchema = Yup.object().shape({
  Message_ID: Yup.number().required("Message ID is required"),
  User_ID: Yup.array()
    .of(Yup.number())
    .min(1, "At least one user must be selected")
    .required("User(s) are required"),
});

export default function UserMessageForm() {
  const [messageOptions, setMessageOptions] = useState([]);
  const [userOptions, setUserOptions] = useState([]);
  const navigate = useNavigate();
  // ✅ User Options me "Select All" add karo
  const allUserOption = { value: "all", label: "Select All Users" };
  const combinedUserOptions = [allUserOption, ...userOptions];

  // 🔹 Fetch dropdown data
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await GetAllActiveMasterMessage();
        const options = res.data.data.map(
          (msg: { Message_ID: string; Subject: string }) => ({
            value: msg.Message_ID,
            label: `${msg.Message_ID} - ${msg.Subject}`,
          })
        );
        setMessageOptions(options);
      } catch (error) {
        console.error("Error fetching master messages:", error);
      }
    };

    const fetchUsers = async () => {
      try {
        const res = await GetAllActiveUsers();
        const options = res.data.data.map(
          (user: { User_ID: string; User_Name: string }) => ({
            value: user.User_ID,
            label: `${user.User_ID} - ${user.User_Name}`,
          })
        );
        setUserOptions(options);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchMessages();
    fetchUsers();
  }, []);

  const formik = useFormik({
    initialValues: {
      Message_ID: "",
      User_ID: [],
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          Message_ID: values.Message_ID,
          User_IDs: values.User_ID,
          Org_Code: "",
          Add_By_User: "Admin",
          Update_By_User: "Admin",
        };

        // ✅ Use service instead of axios.post
        const res = await SendMessageToUsers(payload);

        await Swal.fire({
          icon: "success",
          title: "Success",
          text:
            res.data.message || "Message sent successfully to selected users!",
          confirmButtonColor: "#3085d6",
        });

        resetForm();
        navigate("/admin/message/list");
      } catch (err: unknown) {
        const error = err as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        console.error("❌ Error:", error.response?.data || error.message);
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: error.response?.data?.message || "Something went wrong.",
          confirmButtonColor: "#d33",
        });
      }
    },
  });
  return (
    <>
      <ComponentCard
        title={
          <div className="text-white px-6 py-4 rounded-t text-lg font-semibold bg-gray-800">
            Create User Message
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
          {/* Message ID Dropdown */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="Message_ID"
              className="text-lg font-semibold text-gray-800"
            >
              संदेश/Message<span className="text-red-500">*</span>
            </Label>
            <Select
              name="Message_ID"
              options={messageOptions}
              placeholder="Select Message"
              isSearchable
              value={
                messageOptions.find(
                  (opt) => opt.value === formik.values.Message_ID
                ) || null
              }
              onChange={(opt) => formik.setFieldValue("Message_ID", opt?.value)}
            />
            {formik.touched.Message_ID && formik.errors.Message_ID && (
              <p className="text-red-500 text-sm">{formik.errors.Message_ID}</p>
            )}
          </div>

          {/* User ID Multi-Select Dropdown */}
          <div className="p-4 bg-white rounded shadow-lg border border-black space-y-2">
            <Label
              htmlFor="User_ID"
              className="text-lg font-semibold text-gray-800"
            >
              उपयोगकर्ता / Users<span className="text-red-500">*</span>
            </Label>

            <Select
              name="User_ID"
              options={combinedUserOptions}
              placeholder="Select Users"
              isSearchable
              isMulti
              classNames={{
                option: ({ data, isFocused }) =>
                  data.value === "all"
                    ? `bg-blue-800 text-white font-bold ${
                        isFocused ? "bg-blue-900" : ""
                      }`
                    : `${isFocused ? "bg-gray-100" : "bg-white"} text-black`,
                multiValue: ({ data }) =>
                  data.value === "all"
                    ? "bg-blue-800 text-white"
                    : "bg-gray-200 text-black",
                multiValueLabel: ({ data }) =>
                  data.value === "all" ? "text-white" : "text-black",
              }}
              value={
                combinedUserOptions.filter((opt) =>
                  formik.values.User_ID?.includes(opt.value)
                ) || []
              }
              onChange={(selectedOptions) => {
                if (!selectedOptions) {
                  formik.setFieldValue("User_ID", []);
                  return;
                }

                const values = selectedOptions.map((opt) => opt.value);

                // ✅ If "Select All" is chosen
                if (values.includes("all")) {
                  formik.setFieldValue(
                    "User_ID",
                    userOptions.map((opt) => opt.value) // Select all user IDs
                  );
                } else {
                  formik.setFieldValue("User_ID", values);
                }
              }}
            />

            {formik.touched.User_ID && formik.errors.User_ID && (
              <p className="text-red-500 text-sm">{formik.errors.User_ID}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Send Now
            </button>
            {/* Footer */}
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
    </>
  );
}
