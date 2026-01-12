import React from "react";
import FileSaver from "file-saver";
import * as XLSX from "xlsx";

export const ExportCSV = ({ csvData, fileName }) => {
  const fileType =
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8";
  const fileExtension = ".xlsx";

  // ✅ Helper to flatten nested objects/arrays
  const flattenObject = (obj, parentKey = "", res = {}) => {
    for (let key in obj) {
      if (!obj.hasOwnProperty(key)) continue;
      const propName = parentKey ? `${parentKey}.${key}` : key;
      const value = obj[key];

      if (value && typeof value === "object" && !Array.isArray(value)) {
        flattenObject(value, propName, res);
      } else if (Array.isArray(value)) {
        // Join arrays into comma-separated string
        res[propName] = value.join(", ");
      } else {
        res[propName] = value;
      }
    }
    return res;
  };

  const exportToCSV = (csvData, fileName) => {
    if (!csvData || csvData.length === 0) {
      alert("No data available to export");
      return;
    }

    // 🧹 Remove sensitive fields like 'password' and flatten data
    const cleanedData = csvData.map((item) => {
      const { password, ...rest } = item;
      return flattenObject(rest);
    });

    const ws = XLSX.utils.json_to_sheet(cleanedData);
    const wb = { Sheets: { data: ws }, SheetNames: ["data"] };
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: fileType });
    FileSaver.saveAs(data, fileName + fileExtension);
  };

  return (
    <button
      className="px-3 py-2 text-sm rounded-md bg-[#175C52] text-[#F8F3E8] hover:bg-[#F8F3E8] hover:text-[#F79026]"
      style={{ cursor: "pointer", fontSize: "14px" }}
      onClick={() => exportToCSV(csvData, fileName)}
    >
      Download Excel
    </button>
  );
};
