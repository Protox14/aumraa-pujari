import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "../../utils/toast";
import { apiurl } from "../../config/config";
import { getToken } from "../../config/webStorage";
import { Clock, Video, FileText, CheckCircle, XCircle, DollarSign } from "lucide-react";

export default function ServiceSection() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = getToken("auth_token");

  const fetchServices = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${apiurl}/practitioner/services`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.status === "success") {
        setServices(response.data.data);
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to load services";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#175c52]"></div>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-lg">No services found.</p>
        <p className="text-sm text-gray-400 mt-2">
          Contact Aumraa Support Team for creating a service.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      <h2 className="text-2xl font-bold text-gray-800">My Services</h2>

      {/* FULL WIDTH SERVICE CARDS */}
      <div className="space-y-6 w-full">
        {services.map((service) => {
          const payg = service.pay_as_you_go;
          const isActive = service.status === "Active";

          return (
            <div
              key={service.id}
              className={`w-full bg-white rounded-xl shadow-md border overflow-hidden transition-all hover:shadow-lg ${
                isActive ? "border-green-200" : "border-gray-200 opacity-90"
              }`}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[#175c52] to-[#1a7a6d] text-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{service.serviceName}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      isActive ? "bg-green-600" : "bg-gray-600"
                    }`}
                  >
                    {service.status}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4">
                {/* Service Type & Delivery */}
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#175c52]" />
                    <span className="font-medium">{service.serviceType.name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {service.deliveryType === "video" ? (
                      <Video className="w-4 h-4 text-blue-600" />
                    ) : (
                      <FileText className="w-4 h-4 text-purple-600" />
                    )}
                    <span className="capitalize">{service.deliveryType}</span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-700 text-sm leading-relaxed">
                  {service.description || "No description provided."}
                </p>

                {/* Pricing */}
                {payg && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-800">
                        Price per minute
                      </span>
                      <span className="text-lg font-bold text-[#175c52]">
                        ${payg.pricePerMinute}
                      </span>
                    </div>
                    <p className="text-xs text-green-700 mt-1">
                      You earn $
                      {payg.pricePerMinute - payg.commissionPerMinute}/min (
                      {payg.commissionPerMinute} commission)
                    </p>
                  </div>
                )}

                {/* Policies */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div
                    className={`text-xs p-2 rounded ${
                      service.cancellationPolicy
                        ? "bg-blue-50 text-blue-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {service.cancellationPolicy ? (
                      <CheckCircle className="w-5 h-5 mx-auto mb-1" />
                    ) : (
                      <XCircle className="w-5 h-5 mx-auto mb-1" />
                    )}
                    Cancellation
                  </div>

                  <div
                    className={`text-xs p-2 rounded ${
                      service.refundpolicy
                        ? "bg-blue-50 text-blue-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {service.refundpolicy ? (
                      <CheckCircle className="w-5 h-5 mx-auto mb-1" />
                    ) : (
                      <XCircle className="w-5 h-5 mx-auto mb-1" />
                    )}
                    Refund
                  </div>

                  <div
                    className={`text-xs p-2 rounded ${
                      service.revisionPolicy
                        ? "bg-blue-50 text-blue-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {service.revisionPolicy ? (
                      <CheckCircle className="w-5 h-5 mx-auto mb-1" />
                    ) : (
                      <XCircle className="w-5 h-5 mx-auto mb-1" />
                    )}
                    Revision
                  </div>
                </div>

                {/* Attachments */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Attachments Allowed</span>
                  {service.attachmentsAllowed ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
