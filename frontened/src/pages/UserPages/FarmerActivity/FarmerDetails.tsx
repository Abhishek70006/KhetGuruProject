import { useFormik } from "formik";
import { useParams, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import Swal from "sweetalert2";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import { useEffect, useState } from "react";
import {
  getAdminUsers,
  UpdateUser,
  fetchUnreadMessagesCount,
} from "../../../services/Common";
import logo from "../../../assests/images/khetgurunew.png";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";
// ✅ Validation Schema
const validationSchema = Yup.object().shape({
  User_Name: Yup.string().required("User Name is required"),
  Mobile_Number: Yup.string().required("Mobile Number is required"),
  WhatsApp_Number: Yup.string().nullable(),
  Father_Name: Yup.string().nullable(),
});

export default function UserForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState({
    User_Name: "",
    Mobile_Number: "",
    WhatsApp_Number: "",
    Father_Name: "",
  });

  const [isUpdate, setIsUpdate] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // ✅ Autofill Mobile from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed?.Mobile_Number) {
        setInitialValues((prev) => ({
          ...prev,
          Mobile_Number: parsed.Mobile_Number,
        }));
      }
    }
  }, []);
  // ✅ Fetch unread messages
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await fetchUnreadMessagesCount({ User_ID: userId });
        if (response.data?.status === 200) {
          setUnreadCount(Number(response.data.data) || 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread messages:", error);
      }
    };

    if (userId) fetchUnreadCount();
  }, [userId]);

  // ✅ Fetch user by ID
  useEffect(() => {
    if (id) {
      getAdminUsers({
        page: 1,
        limit: 1,
        User_ID: Number(id),
      })
        .then((res) => {
          if (res.data?.data?.length > 0) {
            const u = res.data.data[0];
            setInitialValues({
              User_Name: u.User_Name || "",
              Mobile_Number: u.Mobile_Number || "",
              WhatsApp_Number: u.WhatsApp_Number || "",
              Father_Name: u.Father_Name || "",
            });
            setUserId(u.User_ID);
            setIsUpdate(true);
          }
        })
        .catch((err) => console.error("Fetch error:", err));
    }
  }, [id]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!userId) {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "No User ID found for update ❌",
          });
          return;
        }

        await UpdateUser({
          User_ID: userId, // ✅ always use DB ID
          ...values,
          Update_By_User: values.User_Name || "System",
        });

        await Swal.fire({
          icon: "success",
          title: "सफलता (Success)",
          text: "आपकी जानकारी सफलतापूर्वक अपडेट हो गई है (Your information has been updated successfully.)",
        });

        resetForm();
        navigate("/farmer");
      } catch (err) {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to update user ❌",
        });
      }
    },
  });
  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5]  mb-5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={userId} unreadCount={unreadCount} />
        </div>
      </div>

      {/* ✅ Main Content */}
      <div className="flex justify-center items-center flex-1 px-4">
        <div className="relative w-full max-w-5xl bg-white/90 rounded-2xl shadow-lg p-6">
          {/* Header */}
          <div>
            <nav className="text-xl font-medium">
              <a
                href="/home"
                className="text-green-700 hover:underline  text-2xl"
              >
                Home
              </a>
              <span className="text-gray-500 text-2xl"> / Details</span>
            </nav>
            {/* Title */}
            <h2 className="text-xl font-bold text-green-800 mb-6 mt-5">
              किसान पंजीकरण (Farmer Registration)
            </h2>
          </div>

          {/* Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errors = await formik.validateForm();
              if (Object.keys(errors).length > 0) {
                const firstError = Object.values(errors)[0];
                Swal.fire({
                  title: "Validation Error",
                  text: String(firstError),
                  icon: "warning",
                });
                formik.setTouched(
                  Object.keys(formik.values).reduce(
                    (acc, key) => ({ ...acc, [key]: true }),
                    {}
                  )
                );
              } else {
                await formik.submitForm();
              }
            }}
            className="space-y-5"
          >
            {/* User Name */}
            <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
              <Label
                htmlFor="User_Name"
                className="font-semibold text-green-800  text-lg"
              >
                नाम (Name)<span className="text-red-500">*</span>
              </Label>
              <input
                id="User_Name"
                name="User_Name"
                value={formik.values.User_Name}
                onChange={(e) => {
                  const onlyLetters = e.target.value.replace(
                    /[^A-Za-z\u0900-\u097F\s]/g,
                    ""
                  );
                  formik.setFieldValue("User_Name", onlyLetters);
                }}
                onBlur={formik.handleBlur}
                placeholder="नाम (Name)"
                className="mt-1 w-full border rounded p-2"
              />
              {formik.touched.User_Name && formik.errors.User_Name && (
                <p className="text-red-500 text-sm">
                  {formik.errors.User_Name}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm ">
              <Label
                htmlFor="Mobile_Number"
                className="font-semibold text-green-800  text-lg"
              >
                मोबाइल नंबर (Mobile Number)
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="Mobile_Number"
                name="Mobile_Number"
                value={formik.values.Mobile_Number}
                onChange={formik.handleChange}
                placeholder="मोबाइल नंबर"
                disabled
                className="mt-1 w-full border rounded p-2 bg-gray-100"
              />
            </div>

            {/* WhatsApp Number */}
            <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
              <label
                htmlFor="WhatsApp_Number"
                className="font-semibold text-green-800  text-lg"
              >
                व्हाट्सएप नंबर (WhatsApp Number)
              </label>
              <input
                id="WhatsApp_Number"
                name="WhatsApp_Number"
                value={formik.values.WhatsApp_Number}
                onChange={(e) => {
                  const onlyNums = e.target.value.replace(/[^0-9]/g, "");
                  formik.setFieldValue("WhatsApp_Number", onlyNums);
                }}
                onBlur={formik.handleBlur}
                placeholder="WhatsApp Number"
                maxLength={10}
                className="mt-1 w-full border rounded p-2"
              />
              {formik.touched.WhatsApp_Number &&
                formik.errors.WhatsApp_Number && (
                  <p className="text-red-500 text-sm">
                    {formik.errors.WhatsApp_Number}
                  </p>
                )}
            </div>

            {/* Father/Husband Name */}
            <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
              <Label
                htmlFor="Father_Name"
                className="font-semibold text-green-800  text-lg"
              >
                पिता/पति का नाम (Father/Husband Name)
              </Label>
              <input
                id="Father_Name"
                name="Father_Name"
                value={formik.values.Father_Name}
                onChange={(e) => {
                  const onlyLetters = e.target.value.replace(
                    /[^A-Za-z\u0900-\u097F\s]/g,
                    ""
                  );
                  formik.setFieldValue("Father_Name", onlyLetters);
                }}
                onBlur={formik.handleBlur}
                placeholder="पिता/पति का नाम"
                className="mt-1 w-full border rounded p-2"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4  text-lg">
              <button
                onClick={() => window.history.back()}
                type="button"
                className="px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition"
                style={{ backgroundColor: "#8B5E3C" }} // Brown shade
              >
                Back
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition"
              >
                {isUpdate ? "Submit" : "Submit"}
              </button>
            </div>
          </form>

          {/* Footer */}
        </div>
      </div>
      <div className=" mt-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
}
