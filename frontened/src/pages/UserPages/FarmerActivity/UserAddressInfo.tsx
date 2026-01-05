import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import { useNavigate } from "react-router-dom";
import {
  GetUserAddressByUserID,
  InsertUserAddress,
  UpdateUserAddress,
  fetchUnreadMessagesCount,
} from "../../../services/Common";
import logo from "../../../assests/images/khetgurunew.png";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";

// ✅ Validation Schema
const validationSchema = Yup.object().shape({
  address_Line1: Yup.string().required("Address Line 1 is required"),
  address_Line2: Yup.string().nullable(),
  address_Line3: Yup.string().nullable(),
  Village_City: Yup.string().required("Village / City is required"),
  Block_Tehsil: Yup.string().nullable(),
  District: Yup.string().nullable(),
  State: Yup.string().required("State is required"),
  PinCode: Yup.number()
    .typeError("Pin Code must be a number")
    .required("Pin Code is required"),
  User_Lat: Yup.number().typeError("Lat must be a number"),
  User_Lon: Yup.number().typeError("Lon must be a number"),
});

export function UserAddressInfo() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const User_ID = user?.User_ID;
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [initialValues, setInitialValues] = useState({
    address_Line1: "",
    address_Line2: "",
    address_Line3: "",
    Village_City: "",
    Block_Tehsil: "",
    District: "",
    State: "",
    PinCode: "",
    User_Lat: "",
    User_Lon: "",
    address: "",
    address_ID: null,
  });

  // 📍 Get current location
  const fetchCurrentLocation = async () => {
    if (!navigator.geolocation) {
      Swal.fire("Error", "Geolocation not supported", "error");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toString();
        const lon = pos.coords.longitude.toString();

        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
          );
          const data = await geoRes.json();

          const addr = data.address || {};
          setInitialValues((prev) => ({
            ...prev,
            address_Line1: addr.road || "",
            address_Line2: addr.neighbourhood || "",
            Village_City: addr.city || addr.town || addr.village || "",
            Block_Tehsil: addr.suburb || "",
            District: addr.county || addr.state_district || "",
            State: addr.state || "",
            PinCode: addr.postcode || "",
            User_Lat: lat,
            User_Lon: lon,
            address: data.display_name || "",
          }));
        } catch (err) {
          console.error("Reverse geocoding failed:", err);
        }
      },
      () => {
        Swal.fire(
          "Error",
          "Please allow location access for autofill",
          "warning"
        );
      }
    );
  };

  // 🔄 Load address or fallback to location
  useEffect(() => {
    if (!User_ID) {
      fetchCurrentLocation();
      return;
    }

    GetUserAddressByUserID({ User_ID })
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setInitialValues(res.data.data);
        } else {
          fetchCurrentLocation();
        }
      })
      .catch(() => fetchCurrentLocation());
  }, [User_ID]);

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

  // 📝 Formik setup
  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      if (!User_ID) {
        Swal.fire("Error", "User not logged in!", "error");
        return;
      }

      const payload = {
        ...values,
        User_ID,
        Org_Code: "DEFAULT_ORG",
        Add_By_User: user.User_Name || "SYSTEM",
        Update_By_User: user.User_Name || "SYSTEM",
        PinCode: Number(values.PinCode),
        address:
          values.address ||
          `${values.address_Line1}, ${values.address_Line2 || ""}, ${
            values.Village_City
          }, ${values.State}`,
      };

      try {
        const res = values.address_ID
          ? await UpdateUserAddress(payload)
          : await InsertUserAddress(payload);
        if (res.data?.success) {
          Swal.fire({
            title: "सफलता (Success)",
            text: "आपका पता सफलतापूर्वक सहेजा गया।( Your Address saved successfully )",
            icon: "success",
            allowOutsideClick: false, // ❌ disables clicking outside
          }).then(() => {
            if (res.data.data) setInitialValues(res.data.data);
            navigate("/home");
          });
        } else {
          Swal.fire({
            title: "त्रुटि / Error",
            text: res.data?.message || "सहेजने में विफल ❌\nFailed to save ❌",
            icon: "error",
            allowOutsideClick: false,
          });
        }
      } catch (error) {
        Swal.fire({
          title: "Error",
          text: "Server error. Try again later ❌",
          icon: "error",
          allowOutsideClick: false,
        });
      }
    },
  });

  const fields = [
    {
      name: "address_Line1",
      label: "पता लाइन 1 (Address Line 1)",
      required: true,
    },
    { name: "address_Line2", label: "पता लाइन 2 (Address Line 2)" },
    { name: "address_Line3", label: "पता लाइन 3 (Address Line 3)" },
    {
      name: "Village_City",
      label: "गाँव / शहर (Village / City)",
      required: true,
    },
    { name: "Block_Tehsil", label: "ब्लॉक / तहसील (Block / Tehsil)" },
    { name: "District", label: "ज़िला (District)" },
    { name: "State", label: "राज्य (State)", required: true },
    { name: "PinCode", label: "पिन कोड (Pin Code)", required: true },

    // ✅ New fields
    { name: "User_Lat", label: "Latitude (अक्षांश)" },
    { name: "User_Lon", label: "Longitude (देशांतर)" },
  ];
  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5]  mb-5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={User_ID} unreadCount={unreadCount} />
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
              <span className="text-gray-500"> / Address</span>
            </nav>
            <h2 className="text-xl font-bold text-green-800 mb-6 mt-5  text-2xl">
              पता जोड़ें (Add Address)
            </h2>
          </div>

          {/* Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errors = await formik.validateForm();
              if (Object.keys(errors).length > 0) {
                const firstError = Object.values(errors)[0];
                Swal.fire("Validation Error", String(firstError), "warning");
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
            {fields.map((field) => (
              <div
                key={field.name}
                className="p-4 bg-white rounded-md border border-green-200 shadow-sm"
              >
                <Label
                  htmlFor={field.name}
                  className="font-semibold text-green-800 text-lg"
                >
                  {field.label}
                  {field.required && <span className="text-red-500">*</span>}
                </Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  value={(formik.values as any)[field.name]}
                  onChange={(e) => {
                    let val = e.target.value;

                    if (field.name === "PinCode") {
                      val = val.replace(/[^0-9]/g, "").slice(0, 6); // only digits, max 6
                    }

                    if (
                      [
                        "State",
                        "Village_City",
                        "District",
                        "Block_Tehsil",
                      ].includes(field.name)
                    ) {
                      val = val.replace(/[^A-Za-z\u0900-\u097F\s]/g, "");
                    }

                    formik.setFieldValue(field.name, val);
                  }}
                  onBlur={formik.handleBlur}
                  placeholder={field.label}
                  className="mt-1 w-full border rounded p-2"
                />

                {formik.touched[field.name] && formik.errors[field.name] && (
                  <p className="text-red-500 text-sm">
                    {(formik.errors as any)[field.name]}
                  </p>
                )}
              </div>
            ))}

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 text-lg">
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
                className="px-6 py-2 bg-green-700 text-white rounded-lg  text-lg hover:bg-green-800 transition"
              >
                Save Address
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
