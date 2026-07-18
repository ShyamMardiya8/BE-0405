"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import services from "@/app/features";
import { visitState } from "@/app/redux/Slices/visitSlice";
import { customerState } from "@/app/redux/Slices/clientSlice";
import { staffState } from "@/app/redux/Slices/staffSlice";
import CommonTable from "@/app/components/CommonTable";

export default function VisitsPage() {
  const dispatch = useDispatch();
  const { visits = [], loading = false } = useSelector(visitState) || {};
  const { clients = [] } = useSelector(customerState) || {};
  const { staffList = [] } = useSelector(staffState) || {};

  useEffect(() => {
    dispatch(services.fetchVisits());
    dispatch(services.fetchClients());
    dispatch(services.fetchStaff());
  }, [dispatch]);

  const clientOptions = clients.map((c) => ({
    value: c._id || c.id,
    label: c.name || "Unnamed Client",
  }));

  const staffOptions = [
    { value: "", label: "Unassigned" },
    ...staffList.map((s) => ({
      value: s._id || s.id,
      label: s.name || (s.firstname && s.lastname ? `${s.firstname} ${s.lastname}` : s.email || "Unnamed Member"),
    })),
  ];

  const columns = [
    { key: "subject", label: "Subject", sortable: true },
    {
      key: "clientId",
      label: "Client",
      sortable: true,
      render: (val, row) => {
        const clientObj = typeof val === "object" ? val : clients.find((c) => c._id === val || c.id === val);
        return clientObj?.name || "-";
      },
    },
    {
      key: "staffId",
      label: "Assigned Staff",
      sortable: true,
      render: (val, row) => {
        const staffObj = typeof val === "object" ? val : staffList.find((s) => s._id === val || s.id === val);
        return staffObj?.name || (staffObj?.firstname && staffObj?.lastname ? `${staffObj.firstname} ${staffObj.lastname}` : "-");
      },
    },
    { key: "time", label: "Time / Date", sortable: true },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (val) => {
        const status = val || "Pending";
        const badgeStyles = {
          Pending: "bg-amber-50 text-amber-700 border-amber-100",
          Completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
          Canceled: "bg-rose-50 text-rose-700 border-rose-100",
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
    { name: "subject", label: "Subject", type: "text", required: true },
    { name: "clientId", label: "Client", type: "select", options: clientOptions, required: true },
    { name: "staffId", label: "Assigned Staff", type: "select", options: staffOptions, required: false },
    { name: "time", label: "Time / Date", type: "text", required: true },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Pending", "Completed", "Canceled"],
      required: true,
    },
  ];

  const handleSave = async (item, mode) => {
    // Map empty string staffId to null or delete it to match backend schema expectations
    const payload = {
      subject: item.subject,
      clientId: item.clientId,
      time: item.time,
      status: item.status,
    };
    if (item.staffId) {
      payload.staffId = item.staffId;
    }

    if (mode === "create") {
      await dispatch(services.createVisit(payload)).unwrap();
    } else {
      const visitId = item._id || item.id;
      await dispatch(services.updateVisit({ visitId, visitData: payload })).unwrap();
    }
    dispatch(services.fetchVisits());
  };

  const handleDelete = async (item) => {
    const visitId = item._id || item.id;
    await dispatch(services.deleteVisit(visitId)).unwrap();
    dispatch(services.fetchVisits());
  };

  return (
    <div className="space-y-6">
      <CommonTable
        title="Visits"
        columns={columns}
        data={visits}
        loading={loading}
        formFields={formFields}
        onSave={handleSave}
        onDelete={handleDelete}
        addLabel="Add Visit"
        searchPlaceholder="Search visits..."
      />
    </div>
  );
}
