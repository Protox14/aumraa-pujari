import React, { useState, useEffect } from "react";
import { toast } from "../utils/toast.js";
import axios from "axios";
import { apiurl } from "../config/config.js";
import { getToken } from "../config/webStorage.js";
import { FloatingInput } from "../components/floatingInput/floatingInput.jsx";
import { useNavigate, useParams } from "react-router-dom";
import FullscreenLoader from "../components/dynamicLoader.js";

const UserProfiles = () => {
    const { id } = useParams();

    const token = getToken("auth_token");

    const [formData, setFormData] = useState({
        email: "",
        name: "",
        username: "",
        phone: "",
        profilePicture: "",
        isActive: true,
    });

    const navigate = useNavigate();
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const fetchUserData = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${apiurl}/admin`, {
                headers: { Authorization: token },
            });

            if (response?.data?.status === "success") {
                const user = response.data.data || response.data.user;
                setFormData({
                    email: user.email || "",
                    name: user.name || "",
                    username: user.username || "",
                    phone: user.phone || "",
                    profilePicture: user.profilePicture || "",
                    isActive: user.isActive ?? true,
                });
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to fetch user data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserData();
    }, [id]);

    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "name":
                if (!value.trim()) error = "Full name is required.";
                break;
            case "email":
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
                    error = "Invalid email address.";
                break;
            case "phone":
                if (!/^[0-9]{10}$/.test(value))
                    error = "Phone number must be 10 digits.";
                break;
            default:
                break;
        }

        setErrors((prev) => ({ ...prev, [name]: error }));
        return error;
    };

    const allowedImage = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

    const handleFileUpload = async (file, expectedType = "image") => {
        if (!file) return null;
        setUploading(true);

        // Validate file type
        if (expectedType === "image" && !allowedImage.includes(file.type)) {
            toast.error("Only image files are allowed");
            setUploading(false);
            return null;
        }

        const data = new FormData();
        data.append("file", file);
        data.append("upload_preset", "lakmesalon");
        data.append("cloud_name", "dv5del8nh");

        // Determine Cloudinary resource type
        let resourceType = "image"; // Default for profile pictures
        if (file.type.startsWith("video/")) {
            resourceType = "video";
        } else if (file.type.startsWith("image/")) {
            resourceType = "image";
        } else if (file.type === "application/pdf") {
            resourceType = "raw";
        }

        try {
            const res = await fetch(
                `https://api.cloudinary.com/v1_1/dv5del8nh/${resourceType}/upload`,
                { method: "POST", body: data }
            );
            const result = await res.json();
            if (!res.ok || result.error) {
                throw new Error(result.error?.message || "Upload failed");
            }
            return result.secure_url || null;
        } catch (err) {
            toast.error(err.message || "Image upload failed");
            return null;
        } finally {
            setUploading(false);
        }
    };

    const handleChange = async (e) => {
        const { name, value, type, files } = e.target;

        if (type === "file" && files && files[0]) {
            const file = files[0];
            
            // Validate image type for profile picture
            if (!allowedImage.includes(file.type)) {
                toast.error("Only image files allowed for Profile Picture");
                return;
            }
            
            const uploaded = await handleFileUpload(file, "image");
            if (uploaded) {
                setFormData((prev) => ({ ...prev, profilePicture: uploaded }));
                setErrors((prev) => ({ ...prev, profilePicture: "" }));
            }
            return;
        }

        setFormData((prev) => ({ ...prev, [name]: value }));
        validateField(name, value);
    };

    const validate = () => {
        const newErrors = {};
        ["name", "email", "phone"].forEach((field) => {
            const error = validateField(field, formData[field]);
            if (error) newErrors[field] = error;
        });
        setErrors(newErrors);
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) return;

        const payload = {
            name: formData.name,
            phone: formData.phone,
            profilePicture: formData.profilePicture,
        };

        try {
            setLoading(true);
            const res = await axios.put(`${apiurl}/admin`, payload, {
                headers: { Authorization: token },
            });

            if (res?.data?.status === "success") {
                toast.success(res.data.message || "Profile updated!");
                navigate("/profile");
            } else {
                toast.warning(res?.data?.message || "Update failed");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Update failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-6 px-4">
            <FullscreenLoader loading={loading || uploading} />
            <div className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-lg">
                <h2 className="text-2xl md:text-3xl font-bold text-left text-[#175C52] mb-6">
                    Your Profile
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FloatingInput
                            label="Username"
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            disabled={true}
                        />

                        <FloatingInput
                            label="Full Name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            error={errors.name}
                            required={true}
                        />

                        <FloatingInput
                            label="Phone"
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            error={errors.phone}
                            required={true}
                            length={10}
                        />

                        <FloatingInput
                            label="Email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                            disabled={true}
                            required={true}
                        />

                        <div className="md:col-span-2">
                            <div className="max-w-md">
                                <FloatingInput
                                    label="Profile Picture"
                                    type="file"
                                    name="profilePicture"
                                    accept="image/*"
                                    onChange={handleChange}
                                    error={errors.profilePicture}
                                />
                                {uploading && (
                                    <p className="text-sm text-blue-600 mt-1">Uploading...</p>
                                )}
                                {formData.profilePicture && !uploading && (
                                    <div className="mt-3 flex items-center gap-3">
                                        <div className="relative w-16 h-16 rounded-lg overflow-hidden border-2 border-gray-200 shadow-sm">
                                            <img
                                                src={formData.profilePicture}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <p className="text-sm text-gray-600">Current photo</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end mt-8">
                        <button
                            type="submit"
                            disabled={loading || uploading}
                            className="bg-[#175C52] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#F8F3E8] hover:text-[#F79026] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-md"
                        >
                            {loading ? "Updating..." : "Update Profile"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserProfiles;