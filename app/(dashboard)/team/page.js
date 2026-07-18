"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import services from "@/app/features";
import { staffState } from "@/app/redux/Slices/staffSlice";
import CommonTable from "@/app/components/CommonTable";

export default function TeamPage() {
  const dispatch = useDispatch();
  const { staffList = [], loading = false } = useSelector(staffState) || {};

  useEffect(() => {
    dispatch(services.fetchStaff());
  }, [dispatch]);

  const columns = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (val, row) =>
        row.name || (row.firstname && row.lastname ? `${row.firstname} ${row.lastname}` : "-"),
    },
    { key: "email", label: "Email", sortable: true },
    {
      key: "phoneNumber",
      label: "Phone Number",
      sortable: true,
      render: (val, row) => row.phoneNumber || row.mobileNumber || "-",
    },
    { key: "role", label: "Role", sortable: true },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (val, row) => {
        const status = row.status || (row.active ? "Active" : "Inactive");
        const badgeStyles = {
          Active: "bg-emerald-50 text-emerald-700 border-emerald-100",
          "On Site": "bg-blue-50 text-blue-700 border-blue-100",
          "In Transit": "bg-amber-50 text-amber-700 border-amber-100",
          Inactive: "bg-rose-50 text-rose-700 border-rose-100",
        };
        const currentStyle = badgeStyles[status] || "bg-slate-50 text-slate-700 border-slate-100";
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${currentStyle}`}>
            {status}
          </span>
        );
      },
    },
  ];

  const formFields = [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "password", label: "Password (Numeric Pin)", type: "password", required: true },
    { name: "phoneNumber", label: "Phone Number", type: "number", required: true },
    {
      name: "role",
      label: "Role",
      type: "select",
      options: ["Employee", "Admin", "Super Admin"],
      required: true,
    },
  ];

  const handleSave = async (item, mode) => {
    // Map fields to match what the backend expects
    const payload = {
      name: item.name || `${item.firstname || ""} ${item.lastname || ""}`.trim(),
      email: item.email,
      password: Number(item.password),
      phoneNumber: Number(item.phoneNumber || item.mobileNumber),
      role: item.role,
      tasks: item.tasks || [],
    };

    if (mode === "create") {
      await dispatch(services.createStaff(payload)).unwrap();
    } else {
      const staffId = item._id || item.id;
      await dispatch(services.updateStaff({ staffId, staffData: payload })).unwrap();
    }
    dispatch(services.fetchStaff());
  };

  const handleDelete = async (item) => {
    const staffId = item._id || item.id;
    await dispatch(services.deleteStaff(staffId)).unwrap();
    dispatch(services.fetchStaff());
  };

  return (
    <div className="space-y-6">
      <CommonTable
        title="My Team"
        columns={columns}
        data={staffList}
        loading={loading}
        formFields={formFields}
        onSave={handleSave}
        onDelete={handleDelete}
        addLabel="Add Member"
        searchPlaceholder="Search team..."
      />
    </div>
  );
}
