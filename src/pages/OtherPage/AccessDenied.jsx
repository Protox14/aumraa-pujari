// src/pages/AccessDenied.jsx
import React from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import { useNavigate } from "react-router-dom";

const AccessDenied = () => {
  const navigate = useNavigate();

  return (
    <>
      <PageMeta title="Access Denied" description="You don't have permission" />
      <div className="space-y-6 p-6">
        <ComponentCard title="Unauthorized Access">
          <div className="text-center py-8">
            <div className="mb-4">
              <svg
                className="mx-auto h-16 w-16 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-6">
              You do not have permission to access this page.
            </p>
            <button
              onClick={() => navigate("/")}
              className="px-6 py-2 bg-[#175C52] text-white rounded hover:bg-[#F79026] transition"
            >
              Go Back
            </button>
          </div>
        </ComponentCard>
      </div>
    </>
  );
};

export default AccessDenied;