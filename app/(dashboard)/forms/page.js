"use client";

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import services from "@/app/features";

export default function FormsPage() {
  const dispatch = useDispatch();
  
  // Select forms and view (submissions) states from Redux
  const { forms = [], loading: formsLoading } = useSelector((state) => state.form) || {};
  const { submissions = [], loading: viewLoading } = useSelector((state) => state.view) || {};

  // Local UI State
  const [activeTab, setActiveTab] = useState("templates"); // "templates" | "submissions"
  const [currentView, setCurrentView] = useState("list"); // "list" | "builder" | "preview"
  const [searchTerm, setSearchTerm] = useState("");
  
  // Selected items for builder/preview/submission view
  const [editingFormId, setEditingFormId] = useState(null);
  const [previewForm, setPreviewForm] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Form Builder state
  const [formName, setFormName] = useState("");
  const [sections, setSections] = useState([]);
  const [selectedSectionIdx, setSelectedSectionIdx] = useState(null);

  // Modals state
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [sectionModalMode, setSectionModalMode] = useState("create"); // "create" | "edit"
  const [editingSectionIdx, setEditingSectionIdx] = useState(null);
  const [sectionNameInput, setSectionNameInput] = useState("");
  const [sectionActiveInput, setSectionActiveInput] = useState(true);

  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [fieldModalMode, setFieldModalMode] = useState("create"); // "create" | "edit"
  const [editingFieldIdx, setEditingFieldIdx] = useState(null);
  const [fieldLabelInput, setFieldLabelInput] = useState("");
  const [fieldTypeInput, setFieldTypeInput] = useState("text");
  const [fieldRequiredInput, setFieldRequiredInput] = useState(false);

  // Fetch data on load
  useEffect(() => {
    dispatch(services.fetchForms());
    dispatch(services.fetchSubmissions());
  }, [dispatch]);

  // Handle opening Builder for Creating
  const handleOpenCreateForm = () => {
    setEditingFormId(null);
    setFormName("");
    setSections([]);
    setSelectedSectionIdx(null);
    setCurrentView("builder");
  };

  // Handle opening Builder for Editing
  const handleOpenEditForm = (form) => {
    setEditingFormId(form._id);
    setFormName(form.title);
    setSections(form.sections || []);
    setSelectedSectionIdx((form.sections && form.sections.length > 0) ? 0 : null);
    setCurrentView("builder");
  };

  // Handle Form Preview
  const handleOpenPreview = (form) => {
    setPreviewForm(form);
    setCurrentView("preview");
  };

  // Save the entire Form Template
  const handleSaveFormTemplate = async () => {
    if (!formName.trim()) {
      alert("Form Name is required.");
      return;
    }

    const payload = {
      title: formName,
      sections: sections.map(s => ({
        name: s.name,
        active: s.active,
        fields: s.fields || []
      }))
    };

    try {
      if (editingFormId) {
        await dispatch(services.updateForm({ formId: editingFormId, formData: payload })).unwrap();
        alert("Form Template updated successfully.");
      } else {
        await dispatch(services.createForm(payload)).unwrap();
        alert("Form Template created successfully.");
      }
      dispatch(services.fetchForms());
      setCurrentView("list");
    } catch (err) {
      alert(err.message || "Failed to save form template.");
    }
  };

  // Delete Form Template
  const handleDeleteForm = async (formId) => {
    if (confirm("Are you sure you want to delete this form template? This action cannot be undone.")) {
      try {
        await dispatch(services.deleteForm(formId)).unwrap();
        dispatch(services.fetchForms());
        alert("Form deleted successfully.");
      } catch (err) {
        alert(err.message || "Failed to delete form.");
      }
    }
  };

  // Section Modal operations
  const openAddSectionModal = () => {
    setSectionModalMode("create");
    setSectionNameInput("");
    setSectionActiveInput(true);
    setIsSectionModalOpen(true);
  };

  const openEditSectionModal = (idx, section) => {
    setSectionModalMode("edit");
    setEditingSectionIdx(idx);
    setSectionNameInput(section.name);
    setSectionActiveInput(section.active ?? true);
    setIsSectionModalOpen(true);
  };

  const handleSaveSection = () => {
    if (!sectionNameInput.trim()) {
      alert("Section name is required.");
      return;
    }

    if (sectionModalMode === "create") {
      const newSec = {
        name: sectionNameInput,
        active: sectionActiveInput,
        fields: []
      };
      setSections([...sections, newSec]);
      setSelectedSectionIdx(sections.length); // Select newly created section
    } else {
      const updated = [...sections];
      updated[editingSectionIdx] = {
        ...updated[editingSectionIdx],
        name: sectionNameInput,
        active: sectionActiveInput
      };
      setSections(updated);
    }
    setIsSectionModalOpen(false);
  };

  const handleDeleteSection = (idx) => {
    if (confirm("Are you sure you want to delete this section and all of its fields?")) {
      const updated = sections.filter((_, i) => i !== idx);
      setSections(updated);
      setSelectedSectionIdx(updated.length > 0 ? 0 : null);
    }
  };

  // Field Modal operations
  const openAddFieldModal = () => {
    if (selectedSectionIdx === null) {
      alert("Please select or add a section first.");
      return;
    }
    setFieldModalMode("create");
    setFieldLabelInput("");
    setFieldTypeInput("text");
    setFieldRequiredInput(false);
    setIsFieldModalOpen(true);
  };

  const openEditFieldModal = (idx, field) => {
    setFieldModalMode("edit");
    setEditingFieldIdx(idx);
    setFieldLabelInput(field.label);
    setFieldTypeInput(field.fieldType);
    setFieldRequiredInput(field.required ?? false);
    setIsFieldModalOpen(true);
  };

  const handleSaveField = () => {
    if (!fieldLabelInput.trim()) {
      alert("Field Label is required.");
      return;
    }

    const updatedSections = [...sections];
    const currentFields = updatedSections[selectedSectionIdx].fields || [];

    const fieldData = {
      label: fieldLabelInput,
      fieldType: fieldTypeInput,
      required: fieldRequiredInput
    };

    if (fieldModalMode === "create") {
      updatedSections[selectedSectionIdx] = {
        ...updatedSections[selectedSectionIdx],
        fields: [...currentFields, fieldData]
      };
    } else {
      const updatedFields = [...currentFields];
      updatedFields[editingFieldIdx] = fieldData;
      updatedSections[selectedSectionIdx] = {
        ...updatedSections[selectedSectionIdx],
        fields: updatedFields
      };
    }

    setSections(updatedSections);
    setIsFieldModalOpen(false);
  };

  const handleDeleteField = (fieldIdx) => {
    if (confirm("Are you sure you want to delete this field?")) {
      const updatedSections = [...sections];
      updatedSections[selectedSectionIdx] = {
        ...updatedSections[selectedSectionIdx],
        fields: (updatedSections[selectedSectionIdx].fields || []).filter((_, i) => i !== fieldIdx)
      };
      setSections(updatedSections);
    }
  };

  // Mock form submission response state (inside preview mode)
  const [previewResponses, setPreviewResponses] = useState({});
  const handlePreviewResponseChange = (sectionIndex, fieldIndex, label, val) => {
    setPreviewResponses(prev => ({
      ...prev,
      [`${sectionIndex}_${fieldIndex}`]: { label, value: val }
    }));
  };

  const handleTestSubmitPreview = async () => {
    // Validate required fields
    for (let sIdx = 0; sIdx < (previewForm.sections || []).length; sIdx++) {
      const sec = previewForm.sections[sIdx];
      if (!sec.active) continue;
      for (let fIdx = 0; fIdx < (sec.fields || []).length; fIdx++) {
        const field = sec.fields[fIdx];
        if (field.required) {
          const answer = previewResponses[`${sIdx}_${fIdx}`]?.value;
          if (answer === undefined || answer === "") {
            alert(`The field "${field.label}" in section "${sec.name}" is required.`);
            return;
          }
        }
      }
    }

    // Format responses for submitting
    const responsesPayload = {};
    Object.keys(previewResponses).forEach(key => {
      const resp = previewResponses[key];
      responsesPayload[resp.label] = resp.value;
    });

    try {
      await dispatch(services.submitView({
        formId: previewForm._id,
        responses: responsesPayload
      })).unwrap();
      alert("Form submitted successfully! You can find this submission in the 'Submitted Forms' tab.");
      dispatch(services.fetchSubmissions());
      setCurrentView("list");
      setActiveTab("submissions");
      setPreviewResponses({});
    } catch (err) {
      alert(err.message || "Failed to submit form.");
    }
  };

  // Calculations for filters
  const filteredForms = forms.filter(f => 
    f.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSubmissions = submissions.filter(s => 
    s.formId?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.staffId?.name || `${s.staffId?.firstname || ""} ${s.staffId?.lastname || ""}`).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const countTotalFields = (form) => {
    let count = 0;
    if (form.sections) {
      form.sections.forEach(s => count += (s.fields?.length || 0));
    } else if (form.fields) {
      count = form.fields.length;
    }
    return count;
  };

  return (
    <div className="space-y-6">
      {/* Top Header bar with breadcrumbs / actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold mb-1 select-none">
            <span>Dashboard</span>
            <span>&gt;</span>
            <span className={currentView !== "list" ? "cursor-pointer hover:text-purple-600" : "text-slate-600"} onClick={() => setCurrentView("list")}>Forms</span>
            {currentView === "builder" && (
              <>
                <span>&gt;</span>
                <span className="text-slate-600">Form Builder</span>
                <span>&gt;</span>
                <span className="text-purple-600 font-bold">{editingFormId ? "Edit Form" : "Create Form"}</span>
              </>
            )}
            {currentView === "preview" && (
              <>
                <span>&gt;</span>
                <span className="text-slate-600">Form Preview</span>
                <span>&gt;</span>
                <span className="text-purple-600 font-bold">{previewForm?.title}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            {currentView === "builder" ? (editingFormId ? "Edit Form Template" : "New Form Template") : currentView === "preview" ? "Form View & Testing" : "Forms Module"}
          </h1>
        </div>

        {currentView === "list" && (
          <button
            onClick={handleOpenCreateForm}
            className="bg-purple-600 hover:bg-[#7e3af2] active:scale-[0.985] text-white px-4 py-2.5 text-sm font-semibold rounded-lg shadow-sm shadow-purple-600/15 flex items-center gap-1.5 transition-all self-start sm:self-center"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>Create Template</span>
          </button>
        )}
      </div>

      {/* Main List View */}
      {currentView === "list" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col w-full animate-fadeIn">
          {/* Tabs Navigation */}
          <div className="border-b border-slate-200 bg-slate-50/50 flex">
            <button
              onClick={() => { setActiveTab("templates"); setSearchTerm(""); }}
              className={`flex-1 sm:flex-initial px-6 py-3.5 text-sm font-bold border-b-2 transition-all ${
                activeTab === "templates"
                  ? "border-purple-600 text-purple-600 bg-white"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              Form Templates
            </button>
            <button
              onClick={() => { setActiveTab("submissions"); setSearchTerm(""); }}
              className={`flex-1 sm:flex-initial px-6 py-3.5 text-sm font-bold border-b-2 transition-all ${
                activeTab === "submissions"
                  ? "border-purple-600 text-purple-600 bg-white"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              Submitted Forms
            </button>
          </div>

          {/* Search bar */}
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {activeTab === "templates" ? "Template Configurations" : "Form Submissions"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeTab === "templates" 
                  ? "Create and manage structured form templates containing fields and sections." 
                  : "View details of filled checklists submitted by the field staff."}
              </p>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder={activeTab === "templates" ? "Search templates..." : "Search submissions..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2.5 text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-purple-500 rounded-lg outline-none w-full sm:w-64 transition-all focus:ring-4 focus:ring-purple-500/10 placeholder-slate-400"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3 top-3.5"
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
          </div>

          {/* Tab Content */}
          <div className="overflow-x-auto">
            {activeTab === "templates" ? (
              // Form Templates Tab
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 font-semibold select-none">
                    <th className="py-3.5 px-5">Name</th>
                    <th className="py-3.5 px-5">Sections Count</th>
                    <th className="py-3.5 px-5">Total Fields</th>
                    <th className="py-3.5 px-5">Created Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formsLoading ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500">
                        <div className="flex justify-center items-center gap-2">
                          <div className="w-5 h-5 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin"></div>
                          <span>Loading templates...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredForms.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center">
                        <div className="max-w-md mx-auto space-y-3">
                          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">📭</div>
                          <div>
                            <h4 className="font-bold text-slate-800">No form templates found</h4>
                            <p className="text-xs text-slate-500 mt-1">Create a form template using the builder to get started.</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredForms.map((row) => (
                      <tr key={row._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-5 font-bold text-slate-800">{row.title}</td>
                        <td className="py-3.5 px-5 text-slate-600 font-medium">
                          {row.sections?.length || 0} sections
                        </td>
                        <td className="py-3.5 px-5 text-slate-600 font-medium">
                          {countTotalFields(row)} fields
                        </td>
                        <td className="py-3.5 px-5 text-slate-500 font-semibold">
                          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "-"}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleOpenPreview(row)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-purple-600 bg-purple-50 hover:bg-purple-100 transition-all flex items-center gap-1"
                              title="Preview Form"
                            >
                              <span>Preview</span>
                            </button>
                            <button
                              onClick={() => handleOpenEditForm(row)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 transition-all"
                              title="Edit Form Builder"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteForm(row._id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all"
                              title="Delete Form Template"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              // Submitted Forms Tab
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 font-semibold select-none">
                    <th className="py-3.5 px-5">Form Name</th>
                    <th className="py-3.5 px-5">Submitted By</th>
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-5">Time</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewLoading ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500">
                        <div className="flex justify-center items-center gap-2">
                          <div className="w-5 h-5 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin"></div>
                          <span>Loading submissions...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredSubmissions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center">
                        <div className="max-w-md mx-auto space-y-3">
                          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">📭</div>
                          <div>
                            <h4 className="font-bold text-slate-800">No submissions found</h4>
                            <p className="text-xs text-slate-500 mt-1">Submissions filled by staff members will list here.</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredSubmissions.map((row) => {
                      const staffName = row.staffId?.name || (row.staffId?.firstname && row.staffId?.lastname ? `${row.staffId.firstname} ${row.staffId.lastname}` : "-");
                      const dateObj = row.createdAt ? new Date(row.createdAt) : null;
                      return (
                        <tr key={row._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3.5 px-5 font-bold text-slate-800">
                            {row.formId?.title || "Deleted Form template"}
                          </td>
                          <td className="py-3.5 px-5 text-slate-700 font-semibold">{staffName}</td>
                          <td className="py-3.5 px-5 text-slate-500 font-bold">
                            {dateObj ? dateObj.toLocaleDateString() : "-"}
                          </td>
                          <td className="py-3.5 px-5 text-slate-500 font-semibold">
                            {dateObj ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "-"}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <button
                              onClick={() => setSelectedSubmission(row)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-purple-600 bg-purple-50 hover:bg-purple-100 transition-all"
                            >
                              View Response
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Form Builder View */}
      {currentView === "builder" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-fadeIn">
          {/* Header block */}
          <div className="border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Form Name *
              </label>
              <input
                type="text"
                placeholder="Enter form name (e.g. Support Ticket)"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="h-[46px] w-full max-w-md bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-4 text-sm text-slate-900 outline-none transition-all focus:ring-4 focus:ring-purple-500/10 placeholder-slate-400 font-semibold"
              />
            </div>
          </div>

          {/* Core Content - Sections */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-md font-bold text-slate-900">Sections</h3>
              <button
                type="button"
                onClick={openAddSectionModal}
                className="bg-purple-600 hover:bg-[#7e3af2] text-white px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-sm shadow-purple-600/10"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                </svg>
                <span>Add Section</span>
              </button>
            </div>

            {/* Sections list Table */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 font-semibold select-none">
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-4">Active</th>
                    <th className="py-2.5 px-4">Fields Count</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sections.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                        No sections added yet. Click "+ Add Section" to start dividing your form.
                      </td>
                    </tr>
                  ) : (
                    sections.map((sec, idx) => (
                      <tr
                        key={idx}
                        onClick={() => setSelectedSectionIdx(idx)}
                        className={`cursor-pointer transition-colors ${
                          selectedSectionIdx === idx 
                            ? "bg-purple-50/30 hover:bg-purple-50/50" 
                            : "hover:bg-slate-50/40"
                        }`}
                      >
                        <td className="py-2.5 px-4 font-bold text-slate-800">
                          <div className="flex items-center gap-2">
                            {selectedSectionIdx === idx && (
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
                            )}
                            <span>{sec.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            sec.active 
                              ? "bg-emerald-100 text-emerald-700" 
                              : "bg-slate-100 text-slate-500"
                          }`}>
                            {sec.active ? "● Yes" : "○ No"}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 font-semibold">
                          {sec.fields?.length || 0} fields
                        </td>
                        <td className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => openEditSectionModal(idx, sec)}
                              className="p-1 text-slate-400 hover:text-purple-600 transition-colors"
                              title="Edit Section Name"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteSection(idx)}
                              className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                              title="Delete Section"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Section Fields panel */}
          {selectedSectionIdx !== null && sections[selectedSectionIdx] && (
            <div className="border-t border-slate-100 pt-6 space-y-4 animate-fadeIn">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-bold text-slate-900">
                  "{sections[selectedSectionIdx].name}" Fields
                </h4>
                <button
                  type="button"
                  onClick={openAddFieldModal}
                  className="bg-purple-600 hover:bg-[#7e3af2] text-white px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-sm shadow-purple-600/10"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Add Field</span>
                </button>
              </div>

              {/* Fields Table */}
              <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/20">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 font-semibold select-none">
                      <th className="py-2.5 px-4">Label</th>
                      <th className="py-2.5 px-4">Type</th>
                      <th className="py-2.5 px-4">Compulsory</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {(sections[selectedSectionIdx].fields || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-xs text-slate-400">
                          No fields added inside this section yet. Click "+ Add Field" to create items.
                        </td>
                      </tr>
                    ) : (
                      (sections[selectedSectionIdx].fields || []).map((field, fieldIdx) => (
                        <tr key={fieldIdx} className="hover:bg-slate-50/30 transition-colors">
                          <td className="py-2.5 px-4 font-semibold text-slate-800">{field.label}</td>
                          <td className="py-2.5 px-4 text-slate-600 uppercase font-bold text-[10px]">
                            {field.fieldType}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              field.required 
                                ? "bg-red-50 border border-red-100 text-red-600" 
                                : "bg-slate-50 border border-slate-100 text-slate-500"
                            }`}>
                              {field.required ? "Yes" : "No"}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => openEditFieldModal(fieldIdx, field)}
                                className="p-1 text-slate-400 hover:text-purple-600 transition-colors"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDeleteField(fieldIdx)}
                                className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bottom actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentView("list")}
              className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-xl border border-slate-200 transition-all active:scale-95"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveFormTemplate}
              className="bg-purple-600 hover:bg-[#7e3af2] text-white px-5 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all active:scale-[0.985]"
            >
              Save Template
            </button>
          </div>
        </div>
      )}

      {/* Form Preview Mode */}
      {currentView === "preview" && previewForm && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-fadeIn max-w-3xl mx-auto">
          {/* Header */}
          <div className="border-b border-slate-100 pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{previewForm.title}</h2>
              <p className="text-xs text-slate-500 mt-1">Preview how this checklist renders. Fill response fields to test submissions.</p>
            </div>
            <button
              onClick={() => { setCurrentView("list"); setPreviewResponses({}); }}
              className="px-3.5 py-1.5 text-xs font-semibold border border-slate-200 hover:bg-slate-50 rounded-lg transition-all"
            >
              Back to List
            </button>
          </div>

          {/* Render Sections */}
          <div className="space-y-6">
            {(!previewForm.sections || previewForm.sections.length === 0) ? (
              // Simple layout if no sections are defined
              <div className="space-y-4">
                {previewForm.fields && previewForm.fields.map((field, fIdx) => (
                  <div key={fIdx} className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      {field.label}
                    </label>
                    <input
                      type={field.fieldType}
                      className="h-[46px] w-full bg-white border border-slate-200 rounded-xl px-4 text-sm text-slate-900 outline-none"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  </div>
                ))}
              </div>
            ) : (
              // Section Layout
              previewForm.sections.map((sec, sIdx) => {
                if (!sec.active) return null;
                return (
                  <div key={sIdx} className="bg-slate-50/30 border border-slate-100 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 pb-2 border-b border-slate-100">
                      {sec.name}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(!sec.fields || sec.fields.length === 0) ? (
                        <p className="text-xs text-slate-400 italic">No fields in this section.</p>
                      ) : (
                        sec.fields.map((field, fIdx) => {
                          const resKey = `${sIdx}_${fIdx}`;
                          const currentVal = previewResponses[resKey]?.value || "";
                          return (
                            <div key={fIdx} className="flex flex-col gap-1.5">
                              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                                <span>{field.label}</span>
                                {field.required && <span className="text-red-500 font-bold">*</span>}
                              </label>

                              {field.fieldType === "checkbox" ? (
                                <div className="flex items-center gap-2.5 h-[46px]">
                                  <input
                                    type="checkbox"
                                    checked={currentVal === "true"}
                                    onChange={(e) => handlePreviewResponseChange(sIdx, fIdx, field.label, e.target.checked ? "true" : "false")}
                                    className="w-4.5 h-4.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                                  />
                                  <span className="text-xs text-slate-500">Check/Uncheck</span>
                                </div>
                              ) : field.fieldType === "radio" ? (
                                <div className="flex items-center gap-4 h-[46px]">
                                  {["Yes", "No"].map(opt => (
                                    <label key={opt} className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-slate-600">
                                      <input
                                        type="radio"
                                        name={`radio_${sIdx}_${fIdx}`}
                                        checked={currentVal === opt}
                                        onChange={() => handlePreviewResponseChange(sIdx, fIdx, field.label, opt)}
                                        className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-slate-300"
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  ))}
                                </div>
                              ) : (
                                <input
                                  type={field.fieldType}
                                  value={currentVal}
                                  onChange={(e) => handlePreviewResponseChange(sIdx, fIdx, field.label, e.target.value)}
                                  className="h-[46px] w-full bg-white border border-slate-200 rounded-xl px-4 text-sm text-slate-900 focus:border-purple-500 outline-none transition-all"
                                  placeholder={`Enter ${field.label.toLowerCase()}`}
                                />
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Test Submission */}
          <div className="border-t border-slate-100 pt-5 flex justify-end">
            <button
              onClick={handleTestSubmitPreview}
              className="bg-purple-600 hover:bg-[#7e3af2] text-white px-5 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all active:scale-[0.985]"
            >
              Test Form Submission
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Section Modal */}
      {isSectionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full p-6 space-y-4 animate-slideUp">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {sectionModalMode === "create" ? "Add Form Section" : "Edit Section"}
              </h3>
              <button
                onClick={() => setIsSectionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Section Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Customer Details"
                  value={sectionNameInput}
                  onChange={(e) => setSectionNameInput(e.target.value)}
                  className="h-[46px] w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-4 text-sm text-slate-900 outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="sectionActive"
                  checked={sectionActiveInput}
                  onChange={(e) => setSectionActiveInput(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="sectionActive" className="text-xs font-semibold text-slate-600 cursor-pointer">
                  Active (Display to staff)
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSectionModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSection}
                className="bg-purple-600 hover:bg-[#7e3af2] text-white px-4 py-2 text-xs font-semibold rounded-lg shadow-sm"
              >
                Save Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Field Modal */}
      {isFieldModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full p-6 space-y-4 animate-slideUp">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {fieldModalMode === "create" ? "Add Section Field" : "Edit Field"}
              </h3>
              <button
                onClick={() => setIsFieldModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Field Label *</label>
                <input
                  type="text"
                  placeholder="e.g. Phone Number"
                  value={fieldLabelInput}
                  onChange={(e) => setFieldLabelInput(e.target.value)}
                  className="h-[46px] w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-4 text-sm text-slate-900 outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Field Type</label>
                <select
                  value={fieldTypeInput}
                  onChange={(e) => setFieldTypeInput(e.target.value)}
                  className="h-[46px] w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-4 text-sm text-slate-900 outline-none"
                >
                  <option value="text">Text Input</option>
                  <option value="number">Number Input</option>
                  <option value="email">Email Input</option>
                  <option value="date">Date Picker</option>
                  <option value="checkbox">Checkbox (Switch)</option>
                  <option value="radio">Radio Buttons (Yes/No)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="fieldRequired"
                  checked={fieldRequiredInput}
                  onChange={(e) => setFieldRequiredInput(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="fieldRequired" className="text-xs font-semibold text-slate-600 cursor-pointer">
                  Compulsory (Mark as required field)
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsFieldModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveField}
                className="bg-purple-600 hover:bg-[#7e3af2] text-white px-4 py-2 text-xs font-semibold rounded-lg shadow-sm"
              >
                Save Field
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Submission Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col p-6 space-y-4 animate-slideUp overflow-hidden">
            {/* Title / Details */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 flex-shrink-0">
              <div>
                <h3 className="text-md font-bold text-slate-900">
                  {selectedSubmission.formId?.title || "Deleted Form template"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Submitted by{" "}
                  <span className="font-bold text-slate-700">
                    {selectedSubmission.staffId?.name || `${selectedSubmission.staffId?.firstname || ""} ${selectedSubmission.staffId?.lastname || ""}`}
                  </span>{" "}
                  on {selectedSubmission.createdAt ? new Date(selectedSubmission.createdAt).toLocaleString() : "-"}
                </p>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-grow overflow-y-auto space-y-5 pr-1 py-2">
              {(!selectedSubmission.formId?.sections || selectedSubmission.formId.sections.length === 0) ? (
                // Render flat response if no sections
                <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.keys(selectedSubmission.responses || {}).map((label, idx) => (
                    <div key={idx} className="space-y-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {String(selectedSubmission.responses[label] ?? "-")}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                // Render responses grouped by section
                selectedSubmission.formId.sections.map((section, sIdx) => {
                  // Get fields for this section
                  const sectionFields = section.fields || [];
                  return (
                    <div key={sIdx} className="bg-slate-50/30 border border-slate-100 rounded-xl p-5 space-y-3">
                      <h4 className="text-sm font-bold text-slate-800 pb-1.5 border-b border-slate-100">
                        {section.name}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        {sectionFields.map((field, fIdx) => {
                          const value = selectedSubmission.responses?.[field.label] ?? "-";
                          return (
                            <div key={fIdx} className="space-y-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                {field.label}
                              </p>
                              <p className="text-sm font-bold text-slate-800">
                                {value === "true" ? "✓ Yes" : value === "false" ? "✗ No" : String(value)}
                              </p>
                            </div>
                          );
                        })}
                        {sectionFields.length === 0 && (
                          <p className="text-xs text-slate-400 italic col-span-2">No fields configured in this section.</p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex justify-end flex-shrink-0">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="bg-purple-600 hover:bg-[#7e3af2] text-white px-5 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all active:scale-[0.985]"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
