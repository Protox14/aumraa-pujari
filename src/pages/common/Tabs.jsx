import { useState } from "react";

export default function Tabs({ tabs, defaultTab }) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  
    return (
    <div className="w-full">
      {/* TAB HEADERS */}
      <div className="flex gap-1 border-b-2 border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              relative w-full px-6 py-3 text-sm font-medium transition-all duration-200
              rounded-t-lg
              ${
                activeTab === tab.id
                  ? "bg-white text-[#175c52] shadow-md -mb-0.5 z-10"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }
            `}
            style={{
              borderLeft: activeTab === tab.id ? "1px solid #175c52" : "none",
              borderRight: activeTab === tab.id ? "1px solid #175c52" : "none",
              borderTop: activeTab === tab.id ? "2px solid #175c52" : "2px solid transparent",
              borderBottom: activeTab === tab.id ? "2px solid white" : "none",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ACTIVE TAB CONTENT */}
      <div className="p-6 bg-white border border-gray-200 border-t-0 rounded-b-lg shadow-sm">
        {tabs.find((tab) => tab.id === activeTab)?.content}
      </div>
    </div>
  );
}
