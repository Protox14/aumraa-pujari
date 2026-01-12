import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { BiError } from "react-icons/bi";
import { toast } from "../../utils/toast.ts";
import CryptoJS from "crypto-js";

import LoginBanner from "../../assets/logo1.png";
import { apiurl, loginSideImage } from "../../config/config";
import {
  setToken,
  getToken,
  removeToken,
} from "../../config/webStorage";

import FullscreenLoader from "../../components/dynamicLoader";
import { FiEye, FiEyeOff } from "react-icons/fi";

const SECRET_KEY = "MY_ULTRA_SECRET_256BIT_KEY";

const getDeviceInfo = () => {
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    screen: `${window.screen.width}x${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timestamp: Date.now(),
  };
};

const generateDeviceToken = (email) => {
  const deviceInfo = {
    ...getDeviceInfo(),
    email,
    expiresAt: Date.now() + 90 * 24 * 60 * 60 * 1000,
  };
  return CryptoJS.AES.encrypt(
    JSON.stringify(deviceInfo),
    SECRET_KEY
  ).toString();
};

const UserLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);
  const [hasTrustToken, setHasTrustToken] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const [passwordType, setPasswordType] = useState("password");

  const togglePassword = () => {
    setPasswordType(passwordType === "password" ? "text" : "password");
  };

  const navigate = useNavigate();

  useEffect(() => {
    if (!email) {
      setHasTrustToken(false);
      setRememberDevice(false);
      return;
    }

    const trust = getToken("device_trust_token", email);

    if (!trust) {
      setHasTrustToken(false);
      setRememberDevice(false);
      return;
    }

    try {
      const decrypted = CryptoJS.AES.decrypt(trust, SECRET_KEY).toString(
        CryptoJS.enc.Utf8
      );
      const data = JSON.parse(decrypted);

      // Check if email matches
      if (data.email !== email) {
        removeToken("device_trust_token", email);
        setHasTrustToken(false);
        setRememberDevice(false);
        return;
      }

      // Check if device token has expired (90 days)
      if (data.expiresAt && data.expiresAt < Date.now()) {
        removeToken("device_trust_token", email);
        setHasTrustToken(false);
        setRememberDevice(false);
        return;
      }

      const currentDeviceInfo = getDeviceInfo();
      const deviceMatches =
        data.userAgent === currentDeviceInfo.userAgent &&
        data.platform === currentDeviceInfo.platform;
    
      if (!deviceMatches) {
        removeToken("device_trust_token", email);
        setHasTrustToken(false);
        setRememberDevice(false);
        return;
      }

      setHasTrustToken(true);
      setRememberDevice(true);
    } catch {
      // If decryption fails, remove invalid token
      removeToken("device_trust_token", email);
      setHasTrustToken(false);
      setRememberDevice(false);
    }
  }, [email]);

  useEffect(() => {
    const token = getToken("auth_token");

    if (token) {
      navigate("/dashboard");
    }
  }, []);

  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleLogin = async (trustToken = null) => {
    if (!email) {
      setError("Enter email or mobile no.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = { identifier : email };
      const headers = { "Content-Type": "application/json" };

      if (trustToken) headers["x-device-token"] = trustToken;

      const res = await axios.post(`${apiurl}/pujari/login`, payload, {
        headers,
      });

      if (res.data.status === "success") {
        const { token } = res.data.data;

        setToken("auth_token", token);

        if (trustToken) {
          try {
            const decrypted = CryptoJS.AES.decrypt(
              trustToken,
              SECRET_KEY
            ).toString(CryptoJS.enc.Utf8);
            const tokenData = JSON.parse(decrypted);
            const currentDeviceInfo = getDeviceInfo();

            const deviceMatches =
              tokenData.userAgent === currentDeviceInfo.userAgent &&
              tokenData.platform === currentDeviceInfo.platform;
            // Note: Screen and timezone can change legitimately, so we only check primary identifiers

            if (!deviceMatches) {
              // Device doesn't match - this shouldn't happen if backend validates correctly
              // But we'll remove it as a safety measure
              removeToken("device_trust_token", email);
              setHasTrustToken(false);
              setRememberDevice(false);
            }
          } catch (e) {
            // If we can't decrypt, token is invalid - remove it
            removeToken("device_trust_token", email);
            setHasTrustToken(false);
            setRememberDevice(false);
          }
        }

        toast.success("Auto-login successful!");
        navigate("/dashboard")
        // await redirectAfterLogin(token);
      } else if (res.data.status === "OTP_REQUIRED") {
        // Device token was rejected - could be because:
        // 1. Token expired
        // 2. User account was deleted and recreated
        // 3. Token is invalid for this account
        if (trustToken) {
          removeToken("device_trust_token", email);

          setHasTrustToken(false);
          setRememberDevice(false);
          toast.warn(
            "Device trust expired or invalid. Please verify with OTP."
          );
        }
        await sendOtp();
      } else {
        // Login failed for other reasons - could be wrong password, account deleted, etc.
        // If we had a device token, it's likely invalid now
        if (trustToken) {
          removeToken("device_trust_token", email);
          setHasTrustToken(false);
          setRememberDevice(false);
        }
        setError(res.data.message || "Login failed");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Login error";
      const statusCode = err.response?.status;

      // If user is deleted, not found, or unauthorized, remove device token
      if (
        statusCode === 404 ||
        statusCode === 401 ||
        statusCode === 403 ||
        errorMessage.toLowerCase().includes("user not found") ||
        errorMessage.toLowerCase().includes("deleted") ||
        errorMessage.toLowerCase().includes("invalid")
      ) {
        removeToken("device_trust_token", email);
        setHasTrustToken(false);
        setRememberDevice(false);
      }

      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        `${apiurl}/pujari/send-otp`,
        { identifier : email },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.data.status === "success") {
        setShowOtpModal(true);
        setResendTimer(30);
        toast.success("OTP sent!");
      } else {
        setError(res.data.message || "Failed to send OTP");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Error sending OTP";
      const statusCode = err.response?.status;

      // If user is deleted, not found, or unauthorized, remove device token
      if (
        statusCode === 404 ||
        statusCode === 401 ||
        statusCode === 403 ||
        errorMessage.toLowerCase().includes("user not found") ||
        errorMessage.toLowerCase().includes("deleted") ||
        errorMessage.toLowerCase().includes("invalid")
      ) {
        removeToken("device_trust_token", email);
        setHasTrustToken(false);
        setRememberDevice(false);
      }

      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    if (!otp) {
      setError("Enter OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let generatedTrustToken = rememberDevice
        ? generateDeviceToken(email)
        : null;

      const res = await axios.post(
        `${apiurl}/pujari/mfa-otp`,
        { identifier : email, rememberDevice, otp },
        {
          headers: {
            "Content-Type": "application/json",
            "x-device-token": generatedTrustToken,
          },
        }
      );

      if (res.data.status === "success") {
        const { token } = res.data.data;

        setToken("auth_token", token);

        if (rememberDevice && generatedTrustToken) {
          setToken("device_trust_token", generatedTrustToken, email);
        }

        toast.success("Login successful!");

        setShowOtpModal(false);
        setOtp("");
        navigate("/dashboard");
        // await redirectAfterLogin(token);
      } else {
        setError(res.data.message || "Invalid OTP");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Verification failed";
      const statusCode = err.response?.status;

      // If user is deleted, not found, or unauthorized, remove device token
      if (
        statusCode === 404 ||
        statusCode === 401 ||
        statusCode === 403 ||
        errorMessage.toLowerCase().includes("user not found") ||
        errorMessage.toLowerCase().includes("deleted") ||
        errorMessage.toLowerCase().includes("invalid")
      ) {
        removeToken("device_trust_token", email);
        setHasTrustToken(false);
        setRememberDevice(false);
      }

      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const trustToken = getToken("device_trust_token", email);
    await handleLogin(trustToken);
  };

  const closeOtpModal = () => {
    setShowOtpModal(false);
    setOtp("");
    setError("");
    setResendTimer(0);
  };

  return (
    <>
      <FullscreenLoader loading={loading} />

      <div className="flex h-screen items-center justify-center bg-orange-50 md:bg-gray-100">
        <div className="flex w-11/12 md:w-8/12 h-[80%] flex-row-reverse bg-white shadow-lg rounded-lg overflow-hidden">
          {/* Left Section */}
          <div className="w-full md:w-1/2 p-8 flex flex-col justify-center items-center">
            <div className="w-full max-w-sm">
              <h2 className="text-3xl font-bold mb-4 text-gray-800 text-center">
                Welcome Back
              </h2>
              <p className="text-gray-600 text-sm mb-6 text-center">
                Login to continue
              </p>

              {error && !showOtpModal && (
                <div className="text-red-500 text-sm flex items-center gap-2 mb-4">
                  <BiError /> {error}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Email or Phone Number"
                  className="w-full p-3 border border-gray-300 rounded-md"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  disabled={showOtpModal}
                />

                {/* <div className="relative">
                  <input
                    type={passwordType}
                    placeholder="Password"
                    className="w-full p-3 border border-gray-300 rounded-md"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    disabled={showOtpModal}
                  />

                  
                  <span
                    onClick={togglePassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {passwordType === "password" ? <FiEye /> : <FiEyeOff />}
                  </span>
                </div> */}

                {!hasTrustToken && (
                  <div className="flex items-center gap-2 mt-4">
                    <input
                      type="checkbox"
                      id="rememberDevice"
                      checked={rememberDevice}
                      onChange={() => setRememberDevice(!rememberDevice)}
                      className="h-5 w-5"
                      disabled={showOtpModal}
                    />
                    <label
                      htmlFor="rememberDevice"
                      className="text-sm text-gray-600"
                    >
                      Remember this device.
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#f7a420] text-black py-3 rounded-md font-medium"
                  disabled={loading || showOtpModal}
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>

              {/* <p className="text-xs text-gray-400 text-center mt-4">
                Lost Password?{" "}
                <Link to="/forgetpassword" className="text-orange-600">
                  Forgot Password
                </Link>
              </p> */}
            </div>
          </div>

          {/* Right Side Image */}
          <div className="hidden md:flex w-1/2 items-center justify-center">
            {loginSideImage ? (
              <img
                src={loginSideImage}
                alt="Login"
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={LoginBanner}
                alt="Banner"
                className="w-3/4 rounded-[30px]"
              />
            )}
          </div>
        </div>

        {/* OTP Modal */}
        {showOtpModal && (
          <div className="fixed inset-0 bg-orange-50 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-xl font-bold mb-2">Enter OTP</h3>
              <p className="text-sm text-gray-600 mb-4">
                Sent to <strong>{email}</strong>
              </p>

              {error && (
                <div className="text-red-500 text-sm flex items-center gap-2 mb-3">
                  <BiError /> {error}
                </div>
              )}

              <form onSubmit={handleOtpVerify} className="space-y-4">
                <input
                  type="text"
                  placeholder="6-digit OTP"
                  className="w-full p-3 border border-gray-300 rounded-md"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setError("");
                  }}
                  maxLength={6}
                  autoFocus
                />

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 bg-[#f7a420] text-black py-2 rounded-md"
                    disabled={loading}
                  >
                    {loading ? "Verifying..." : "Verify"}
                  </button>

                  <button
                    type="button"
                    onClick={closeOtpModal}
                    className="flex-1 bg-gray-300 py-2 rounded-md"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <button
                onClick={sendOtp}
                className={`text-sm mt-3 block ${resendTimer > 0
                  ? "text-gray-600"
                  : "text-orange-600 underline"
                  }`}
                disabled={loading || resendTimer > 0}
              >
                {resendTimer > 0
                  ? `Resend OTP in ${resendTimer}s`
                  : "Resend OTP"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UserLogin;
