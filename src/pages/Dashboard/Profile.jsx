import { useEffect, useState } from "react";
import axios from "axios";
import { apiurl } from "../../config/config";
import { getToken } from "../../config/webStorage";
import { toast } from "../../utils/toast";
import { Star, MapPin, Clock, Award, BookOpen, Tag, Utensils, BadgeCheck, BadgeX } from "lucide-react"; // Optional: lucide-react icons
import { ShieldCheck } from "lucide-react";
import { FileText, Download } from "lucide-react";
import FullscreenLoader from "../../components/dynamicLoader";

export default function ProfileSection() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = getToken("auth_token");

    const fetchProfile = async () => {
        setLoading(true);

        try {
            const response = await axios.get(`${apiurl}/pujari/profile`, {
                headers: { Authorization: token },
            });

            if (response.data.status === "success") {
                console.log("Pujari Data", response.data);
                setProfile(response.data.data);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchProfile();
    }, [token]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#175c52]"></div>
            </div>
        );
    }

    if (!profile) {
        return <div className="text-center text-gray-500 py-10">No profile data available</div>;
    }

    const {
        firstname,
        lastname,
        profile_pic,
        email,
        mobile,
        dob,
        gender,
        languages,
        experienceYears,
        specializations,
        bio,
        documents,
        isActive,
        address,
        city,
        state,
        country,
        pincode,
        mandirs,
        poojas
    } = profile;


    const isImage = (url) => {
        if (!url) return false;
        return url.match(/\.(jpeg|jpg|png|webp)$/i);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    return (
        <div className="">
            <FullscreenLoader isLoading={loading} />
            {/* Header Section */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-[#0b7162] to-[#175c52] h-15"></div>
                <div className="relative px-8 pb-8">
                    <div className="flex flex-col md:flex-row gap-10 -mt-10 items-center md:items-top">
                        <img
                            src={profile_pic}
                            className="w-40 h-40 rounded-full border-4 border-white shadow-xl object-cover"
                        />

                        <div className="flex flex-col">
                            <h1 className="text-3xl font-bold text-gray-900">
                                {firstname} {lastname}
                                <span className="ml-2">
                                    {isActive ? <BadgeCheck className="text-green-600 inline" /> : <BadgeX className="text-red-600 inline" />}
                                </span>
                            </h1>

                            <p className="text-[#175c52] font-medium mt-1 capitalize">
                                {specializations?.join(", ")}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                {/* Left Column - Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* About */}
                    <div className="bg-white rounded-xl shadow p-6">
                        <h2 className="text-2xl font-semibold mb-4 flex items-center">
                            <BookOpen className="w-6 h-6 mr-2" /> About
                        </h2>
                        <p className="text-gray-700">{bio}</p>
                    </div>


                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Experience</p>
                            <p className="font-medium">{experienceYears} Years</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Languages</p>
                            <p className="font-medium">{languages?.join(", ")}</p>
                        </div>

                        <div className="col-span-2">
                            <p className="text-sm text-gray-500">Specializations</p>
                            <div className="flex flex-wrap gap-2 mt-1">
                                {specializations?.map((s, i) => (
                                    <span key={i} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                                        {s}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {mandirs?.length > 0 && (
                        <div className="bg-white rounded-xl shadow p-6">
                            <h3 className="text-lg font-semibold mb-4">Associated Mandirs</h3>

                            {mandirs.map((m) => (
                                <div key={m.id} className="border-b pb-3 mb-3 last:border-0">
                                    <p className="font-medium">{m.displayName}</p>
                                    <p className="text-sm text-gray-600">
                                        {m.city}, {m.state}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}


                    {poojas?.length > 0 && (
                        <div className="bg-white rounded-xl shadow p-6">
                            <h3 className="text-lg font-semibold mb-4">Poojas Performed</h3>

                            <div className="flex flex-wrap gap-2">
                                {poojas.map((p) => (
                                    <span
                                        key={p.id}
                                        className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                                    >
                                        {p.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Contact & Address */}
                    <div className="bg-white rounded-xl shadow p-6">
                        <h3 className="text-lg font-semibold mb-4">Contact Information</h3>

                        <div className="space-y-2 text-sm text-gray-700">
                            <p>
                                <span className="text-gray-500">Email:</span> {email || "-"}
                            </p>
                            <p>
                                <span className="text-gray-500">Mobile:</span> {mobile || "-"}
                            </p>
                            <p>
                                <span className="text-gray-500">Gender:</span> {gender || "-"}
                            </p>
                            <p>
                                <span className="text-gray-500">DOB:</span>{" "}
                                {dob ? formatDate(dob) : "-"}
                            </p>
                        </div>

                        {/* Address */}
                        <div className="mt-6 pt-4 border-t">
                            <h4 className="font-medium flex items-center mb-2">
                                <MapPin className="w-5 h-5 mr-2 text-red-500" />
                                Address
                            </h4>

                            <p className="text-sm text-gray-700 leading-relaxed">
                                {address}
                                <br />
                                {city}, {state} - {pincode}
                                <br />
                                {country}
                            </p>
                        </div>
                    </div>


                    {documents?.name && (
                        <div className="bg-white rounded-xl shadow p-6 lg:col-span-3">
                            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <ShieldCheck /> Identity Document
                            </h3>

                            {documents.name.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                                <img
                                    src={documents.name}
                                    className="max-h-64 rounded-lg border object-contain"
                                />
                            ) : (
                                <a
                                    href={documents.name}
                                    target="_blank"
                                    className="block p-4 text-center bg-red-50 border rounded-lg font-semibold text-red-700"
                                >
                                    Open Document
                                </a>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}