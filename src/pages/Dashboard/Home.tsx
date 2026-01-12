import Tabs from "../common/Tabs.jsx";
import ProfileSection from "./Profile.jsx";
import ServiceSection from "./Service.jsx";

export default function Home() {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <Tabs
          defaultTab="profile"
          tabs={[
            {
              id: "profile",
              label: "Profile",
              content: <ProfileSection />,
            },
            {
              id: "service",
              label: "Service",
              content: <ServiceSection />,
            },
            {
              id: "transaction",
              label: "Transaction",
              content: <TransactionSection />,
            },
            {
              id: "analytics",
              label: "Analytics",
              content: <AnalyticsSection />,
            },
          ]}
        />
      </div>
    </div>
  );
}

function TransactionSection() {
  return (
    <div className="text-center py-12 bg-gray-50 rounded-lg">
      <p className="text-gray-500 text-lg">Coming Soon.</p>
    </div>
  );
}

function AnalyticsSection() {
  return (
    <div className="text-center py-12 bg-gray-50 rounded-lg">
      <p className="text-gray-500 text-lg">Coming Soon.</p>
    </div>
  );
}
