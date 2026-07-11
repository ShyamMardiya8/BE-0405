"use client";

import React, { useState, useMemo } from "react";

/**
 * CommonTable component for dashboard.
 * @param {string} title - Table title (e.g. "Customers")
 * @param {Array} columns - Column definition [{ key, label, sortable, render }]
 * @param {Array} data - Table data (array of objects)
 * @param {boolean} loading - Loading indicator
 * @param {Array} formFields - Input fields schema for create/edit [{ name, label, type, options, required }]
 * @param {function} onSave - Callback for save (item, mode: 'create' | 'edit')
 * @param {function} onDelete - Callback for delete (item)
 * @param {string} addLabel - Add button label
 * @param {string} searchPlaceholder - Search input placeholder
 */
export default function CommonTable({
  title,
  columns,
  data = [],
  loading = false,
  formFields = [],
  onSave,
  onDelete,
  addLabel = "Add New",
  searchPlaceholder = "Search...",
}) {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");

  // Sorting State
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create"); // 'create' | 'edit'
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [formError, setFormError] = useState("");

  // Delete Confirmation State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Handle Sort Click
  const handleSort = (key, sortable) => {
    if (!sortable) return;
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Filter & Sort Data
  const processedData = useMemo(() => {
    let result = [...data];

    // Search filter
    if (searchTerm.trim() !== "") {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter((row) =>
        Object.keys(row).some((key) => {
          const val = row[key];
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(lowerSearch);
        })
      );
    }

    // Sort
    if (sortConfig.key) {
      result.sort((a, b) => {
        let valA = a[sortConfig.key];
        let valB = b[sortConfig.key];

        // Format values for sorting if they are nested/missing
        if (valA === undefined || valA === null) valA = "";
        if (valB === undefined || valB === null) valB = "";

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
        if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, sortConfig]);

  // Paginated Data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return processedData.slice(startIndex, startIndex + rowsPerPage);
  }, [processedData, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(processedData.length / rowsPerPage) || 1;

  // Open Create Form
  const openCreateModal = () => {
    setFormMode("create");
    setSelectedItem(null);
    const initialData = {};
    formFields.forEach((f) => {
      initialData[f.name] = f.type === "select"
        ? (typeof f.options?.[0] === "object" ? f.options[0].value : (f.options?.[0] || ""))
        : "";
    });
    setFormData(initialData);
    setFormError("");
    setIsFormOpen(true);
  };

  // Open Edit Form
  const openEditModal = (item) => {
    setFormMode("edit");
    setSelectedItem(item);
    const initialData = {};
    formFields.forEach((f) => {
      // Map properties gracefully: e.g. for staff we might need to construct name if missing, or map role/mobileNumber
      let val = item[f.name];
      if (val === undefined || val === null) {
        if (f.name === "name" && item.firstname && item.lastname) {
          val = `${item.firstname} ${item.lastname}`;
        } else if (f.name === "phoneNumber" && item.mobileNumber) {
          val = item.mobileNumber;
        } else {
          val = "";
        }
      }
      initialData[f.name] = val;
    });
    setFormData(initialData);
    setFormError("");
    setIsFormOpen(true);
  };

  // Handle Form Input Change
  const handleInputChange = (name, value, type) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save Form
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    // Validate required fields
    for (const field of formFields) {
      if (field.required && !String(formData[field.name]).trim()) {
        setFormError(`${field.label} is required.`);
        return;
      }
    }

    // Cast fields to correct types (e.g. number validation requirements)
    const payload = { ...formData };
    formFields.forEach((field) => {
      if (field.type === "number" || field.name === "password" || field.name === "phoneNumber") {
        if (payload[field.name] !== undefined && payload[field.name] !== "") {
          const num = Number(payload[field.name]);
          if (isNaN(num)) {
            setFormError(`${field.label} must be a number.`);
            return;
          }
          payload[field.name] = num;
        }
      }
    });

    if (formError) return;

    try {
      if (formMode === "create") {
        await onSave(payload, "create");
      } else {
        await onSave({ ...selectedItem, ...payload }, "edit");
      }
      setIsFormOpen(false);
    } catch (err) {
      setFormError(err.message || "An error occurred while saving.");
    }

    setFormData({})
  };

  // Open Delete Confirmation
  const openDeleteModal = (item) => {
    setItemToDelete(item);
    setIsDeleteOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    try {
      await onDelete(itemToDelete);
      setIsDeleteOpen(false);
    } catch (err) {
      alert(err.message || "An error occurred while deleting.");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn flex flex-col w-full">
      {/* Table Header Controls */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your dashboard items and configure records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 pr-4 py-2 text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-purple-500 rounded-lg outline-none w-56 sm:w-64 transition-all focus:ring-4 focus:ring-purple-500/10 placeholder-slate-400"
            />
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3 top-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Add New Button */}
          {onSave && (
            <button
              onClick={openCreateModal}
              className="bg-purple-600 hover:bg-[#7e3af2] active:scale-[0.985] text-white px-4 py-2 text-sm font-semibold rounded-lg shadow-sm shadow-purple-600/15 flex items-center gap-1.5 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              <span>{addLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 font-semibold select-none">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key, col.sortable)}
                  className={`py-3.5 px-5 ${
                    col.sortable ? "cursor-pointer hover:bg-slate-100/50 transition-colors" : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.label}</span>
                    {col.sortable && (
                      <span className="text-slate-400 text-[10px]">
                        {sortConfig.key === col.key
                          ? sortConfig.direction === "asc"
                            ? "▲"
                            : "▼"
                          : "⇅"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {(onSave || onDelete) && <th className="py-3.5 px-5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              // Spinner Loader
              <tr>
                <td colSpan={columns.length + 1} className="py-12 text-center text-slate-500">
                  <div className="flex justify-center items-center gap-2">
                    <div className="w-5 h-5 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin"></div>
                    <span>Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={columns.length + 1} className="py-16 text-center">
                  <div className="max-w-md mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
                      📭
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">No records found</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Try adjusting your search terms or add a new record to get started.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              // Rows
              paginatedData.map((row, rIdx) => {
                const rowId = row._id || row.id || rIdx;
                return (
                  <tr key={rowId} className="hover:bg-slate-50/50 transition-colors">
                    {columns.map((col) => (
                      <td key={col.key} className="py-3.5 px-5 text-slate-700 font-medium">
                        {col.render ? col.render(row[col.key], row) : row[col.key] || "-"}
                      </td>
                    ))}
                    {(onSave || onDelete) && (
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5">
                          {onSave && (
                            <button
                              onClick={() => openEditModal(row)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 transition-all"
                              title="Edit Record"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => openDeleteModal(row)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all"
                              title="Delete Record"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!loading && processedData.length > 0 && (
        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-slate-500 text-xs font-semibold select-none">
          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded px-1.5 py-1 text-slate-700 outline-none transition-colors"
            >
              {[5, 10, 20, 50].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            <span>records per page</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 active:scale-95 disabled:scale-100 border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-all"
            >
              Prev
            </button>
            <span className="text-slate-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 active:scale-95 disabled:scale-100 border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-all"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-md w-full max-h-[90vh] flex flex-col p-6 space-y-4 animate-slideUp overflow-hidden">
            {/* Modal Title */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {formMode === "create" ? addLabel : `Edit Record`}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Error alerts */}
            {formError && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2.5 text-red-800 text-xs leading-relaxed flex-shrink-0">
                <svg className="flex-shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{formError}</span>
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleSave} className="flex-grow flex flex-col overflow-hidden min-h-0">
              <div className="space-y-4 overflow-y-auto pr-1 flex-grow pb-4">
                {formFields.map((field) => (
                  <div key={field.name} className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>

                    {field.type === "select" ? (
                      <select
                        value={formData[field.name] || ""}
                        onChange={(e) => handleInputChange(field.name, e.target.value, field.type)}
                        className="h-[46px] w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-4 text-sm text-slate-900 outline-none transition-all focus:ring-4 focus:ring-purple-500/10"
                      >
                        {field.options?.map((opt) => {
                          const val = typeof opt === "object" ? opt.value : opt;
                          const label = typeof opt === "object" ? opt.label : opt;
                          return (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleInputChange(field.name, e.target.value, field.type)}
                        className="h-[46px] w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-4 text-sm text-slate-900 outline-none transition-all focus:ring-4 focus:ring-purple-500/10 placeholder-slate-400"
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 active:scale-95 rounded-xl border border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-[#7e3af2] active:scale-[0.985] text-white px-5 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full p-6 space-y-4 text-center animate-slideUp">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto text-xl">
              ⚠️
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Are you absolutely sure?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                This action will delete the record for{" "}
                <span className="font-bold text-slate-700">
                  {itemToDelete?.name ||
                    (itemToDelete?.firstname && `${itemToDelete.firstname} ${itemToDelete.lastname}`) ||
                    "this item"}
                </span>{" "}
                permanently. This process cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 active:scale-95 rounded-xl border border-slate-200 transition-all flex-1"
              >
                No, Keep it
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="bg-red-600 hover:bg-red-700 active:scale-[0.985] text-white px-4 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all flex-1"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
