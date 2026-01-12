import { useState, useMemo } from "react";
import { LuPencil, LuTrash, LuEye } from "react-icons/lu";
import {
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import Badge from "../../../components/ui/badge/Badge";
import { Link } from "react-router-dom";
import { ExportCSV } from "../../exportcsv/exportCsv.jsx";

const Pagination = ({ totalPages, currentPage, onPageChange }) => {
  const pages = [...Array(totalPages).keys()].map((page) => page + 1);

  return (
    <div className="flex justify-center mt-4 space-x-2">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 bg-gray-200 rounded-md text-gray-600 hover:bg-gray-300 disabled:opacity-50"
      >
        Prev
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-3 py-1 rounded-md text-sm font-medium ${page === currentPage
            ? "bg-blue-500 text-white"
            : "bg-gray-200 text-gray-700 hover:bg-blue-100"
            }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 bg-gray-200 rounded-md text-gray-600 hover:bg-gray-300 disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
};

const Table = ({
  data,
  columns,
  rowsPerPage = 25,
  handleAction,
  customActions = [],
  fileName,
  downloadexl,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    return data.filter((row) =>
      Object.values(row).some((value) =>
        String(value || "").toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    return [...filteredData].sort((a, b) => {
      if ((a[sortConfig.key] || "") < (b[sortConfig.key] || ""))
        return sortConfig.direction === "asc" ? -1 : 1;
      if ((a[sortConfig.key] || "") > (b[sortConfig.key] || ""))
        return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  const totalPages = Math.ceil(sortedData.length / rowsPerPage);
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = sortedData.slice(indexOfFirstRow, indexOfLastRow);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleSort = (columnKey) => {
    let direction = "asc";
    if (sortConfig.key === columnKey && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key: columnKey, direction });
  };

  return (
    <div className="w-full max-w-6xl mx-auto mt-6 px-3">
      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          placeholder="Search..."
          className="border border-gray-300 rounded-md px-3 py-2 w-full max-w-sm focus:ring focus:ring-blue-200 focus:outline-none"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
        <div className="flex space-x-2">
          {customActions.map((action, i) =>
            action.type === "link" ? (
              <Link
                key={i}
                to={action.link}
                className={`px-3 py-2 text-sm rounded-md ${action.className}`}
              >
                {action.label}
              </Link>
            ) : null
          )}
          {downloadexl && <ExportCSV csvData={data} fileName={fileName} />}
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
        <table className="w-full text-sm text-left text-gray-500">
          <colgroup>
            <col className="w-16" />
            {columns.map((col, i) => (
              <col
                key={i}
                className={col.accessor === "action" ? "w-[150px]" : "w-[180px] sm:w-[200px]"}
              />
            ))}
          </colgroup>

          <TableHeader className="border-b border-gray-100">
            <TableRow>
              <TableCell className="px-5 py-3 font-medium text-gray-500 text-start">S.No</TableCell>
              {columns.map((col) => {
                const isActive = sortConfig.key === col.accessor;
                const isAction = col.accessor === "action";
                return (
                  <th
                    key={col.accessor}
                    onClick={() => !isAction && handleSort(col.accessor)}
                    className={`px-5 py-3 font-medium text-gray-500 text-start ${isAction ? "cursor-default" : "cursor-pointer"
                      } select-none`}
                  >
                    <div className="flex items-center">
                      <span className="truncate">{col.label}</span>
                      {!isAction && (
                        <span className="flex flex-col pl-2 leading-none">
                          <span
                            className={`${isActive && sortConfig.direction === "asc" ? "text-blue-600" : "text-gray-400"} text-[10px]`}
                          >
                            ▲
                          </span>
                          <span
                            className={`${isActive && sortConfig.direction === "desc" ? "text-blue-600" : "text-gray-400"} text-[10px]`}
                          >
                            ▼
                          </span>
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100">
            {currentRows.length > 0 ? (
              currentRows.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell className="px-4 py-3">{indexOfFirstRow + idx + 1}</TableCell>
                  {columns.map((col) => {
                    const value = col.getValue ? col.getValue(row) : row[col.accessor];
                    // if (col.accessor === "action") {
                    //   return (
                    //     <TableCell key={col.accessor} className="px-4 py-3">
                    //       <div className="flex space-x-3">
                    //         <button className="text-yellow-600 hover:text-yellow-800 bg-yellow-100 p-1 rounded-md" onClick={() => handleAction("view", row)}>
                    //           <LuEye className="w-4 h-4" />
                    //         </button>
                    //         <button className="text-green-600 hover:text-green-800 bg-green-100 p-1 rounded-md" onClick={() => handleAction("edit", row)}>
                    //           <LuPencil className="w-4 h-4" />
                    //         </button>
                    //         <button className="text-red-600 hover:text-red-800 bg-red-100 p-1 rounded-md" onClick={() => handleAction("delete", row)}>
                    //           <LuTrash className="w-4 h-4" />
                    //         </button>
                    //       </div>
                    //     </TableCell>
                    //   );
                    // }

                    if (col.accessor === "action") {
                      const hideDelete =
                        row.status === "UNAVAILABLE" || row.status === "archived";

                      return (
                        <TableCell key={col.accessor} className="px-4 py-3">
                          <div className="flex space-x-3">
                            {/* VIEW */}
                            <button
                              className="text-yellow-600 hover:text-yellow-800 bg-yellow-100 p-1 rounded-md"
                              onClick={() => handleAction("view", row)}
                            >
                              <LuEye className="w-4 h-4" />
                            </button>

                            {/* EDIT */}
                            <button
                              className="text-green-600 hover:text-green-800 bg-green-100 p-1 rounded-md"
                              onClick={() => handleAction("edit", row)}
                            >
                              <LuPencil className="w-4 h-4" />
                            </button>

                            {/* DELETE – sirf tab dikhana jab UNAVAILABLE/archived na ho */}
                            {!hideDelete && (
                              <button
                                className="text-red-600 hover:text-red-800 bg-red-100 p-1 rounded-md"
                                onClick={() => handleAction("delete", row)}
                              >
                                <LuTrash className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </TableCell>
                      );
                    }

                    if (col.accessor === "profilePicture") {
                      return (
                        <TableCell key={col.accessor} className="px-4 py-3">
                          <img src={value} alt="profile" className="rounded-full h-[50px] w-[50px]" />
                        </TableCell>
                      );
                    }
                    if (col.accessor === "status" || col.accessor === "isActive") {
                      return (
                        <TableCell key={col.accessor} className="px-4 py-3">
                          <Badge
                            size="sm"
                            color={row[col.accessor] === "approve" || row[col.accessor] === true ? "success" : row[col.accessor] === "pending" || row[col.accessor] === false ? "warning" : "error"}
                          >
                            {row[col.accessor] === true ? "Active" : row[col.accessor] === false ? "In-active" : value}
                          </Badge>
                        </TableCell>
                      );
                    }
                    return (
                      <TableCell
                        key={col.accessor}
                        className={`px-4 py-3 ${col.accessor === "name" ? "capitalize" : ""}`}
                      >
                        {value || "-"}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-3 text-gray-500 text-center">
                  No results found
                </td>
              </tr>
            )}
          </TableBody>
        </table>
      </div>

      {totalPages > 1 && <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={handlePageChange} />}
    </div>
  );
};

export default Table;
