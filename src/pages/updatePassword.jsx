import { useState } from "react";
import { toast } from "../utils/toast.js";
import axios from "axios";
import { apiurl } from "../config/config.js";
import { decodeJWT, getToken } from "../config/webStorage.js";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FloatingInput } from "../components/floatingInput/floatingInput.jsx";
import { useNavigate } from "react-router-dom";
import FullscreenLoader from "../components/dynamicLoader.js";

const UpdatePassword = () => {

  const token = getToken("auth_token");
  const payload = decodeJWT(token);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({

    newPassword: "",
    confirmPassword: "",
    otp: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const [showPassword, setShowPassword] = useState({

    new: false,
    confirm: false,
  });

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const validateField = (name, value) => {
    let error = "";
    switch (name) {

      case "newPassword":
        if (!value) error = "New password is required.";
        else if (value.length < 6) error = "Password must be at least 6 characters.";
        break;
      case "confirmPassword":
        if (!value) error = "Please confirm your new password.";
        else if (value !== formData.newPassword) error = "Passwords do not match.";
        break;
      case "otp":
        if (!value) error = "OTP is required.";
        break;
      default:
        break;
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const validate = () => {
    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });
    setErrors(newErrors);
    return newErrors;
  };

  // Step 1: Send OTP
  const sendOtp = async () => {
    const validationErrors = validate();
    if (validationErrors.newPassword || validationErrors.confirmPassword) return;

    setLoading(true);

    try {

      const res = await axios.post(`${apiurl}/pujari/send-otp`, {
        email: payload.email
      }, {
        headers: { Authorization: token },
      });

      if (res.data?.status === "success") {
        toast.success("OTP sent to your registered email/phone.");
        setOtpSent(true);
      } else {
        toast.error(res.data?.message || "Failed to send OTP.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and update password
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

      if (!otpSent) {
      await sendOtp();
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length) return;

    try {

      const payload = {
        password: formData.newPassword,
        otp: formData.otp,
      };

      const res = await axios.put(`${apiurl}/pujari/update-password`, payload, {
        headers: { Authorization: token },
      });

      if (res?.data?.status === "success") {
        toast.success(res.data.message || "Password updated successfully!");
        navigate("/dashboard");
        setFormData({ newPassword: "", confirmPassword: "", otp: "" });
        setErrors({});
        setOtpSent(false);
      } else {
        toast.error(res?.data?.message || "Failed to update password.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FullscreenLoader loading={loading} />
      <div className="min-h-screen py-6 px-4">
        <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-xl space-y-6 overflow-y-auto">
          <h2 className="text-2xl font-bold text-left text-[#175C52]">
            Update Password
          </h2>

          <div className="space-y-5">
            {["newPassword", "confirmPassword"].map((field, idx) => (
              <div key={idx} className="relative">
                <FloatingInput
                  label={
                    field === "newPassword"
                      ? "New Password"
                      : "Confirm Password"
                  }
                  type={showPassword[field] ? "text" : "password"}
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  error={errors[field]}
                  required={true}
                  allowNumbers={true}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility(field)}
                  className="absolute right-3 top-3 text-gray-500"
                >
                  {showPassword[field] ? <FiEye /> : <FiEyeOff />}
                </button>
              </div>
            ))}

            {otpSent && (
              <FloatingInput
                label="Enter OTP"
                type="text"
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                error={errors.otp}
                required={true}
                allowNumbers={true}
              />
            )}

            <button
              type="submit"
              disabled={loading}
              onClick={handleSubmit}
              className="bg-[#175C52] text-white px-4 py-2 rounded-md font-light hover:bg-[#F8F3E8] hover:text-[#F79026]   transition w-full"
            >
              {loading ? "Processing..." : otpSent ? "Update Password" : "Send OTP"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default UpdatePassword;
