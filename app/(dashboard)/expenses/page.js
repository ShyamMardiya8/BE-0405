"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import services from "@/app/features";
import { expenseState } from "@/app/redux/Slices/expenseSlice";
import { staffState } from "@/app/redux/Slices/staffSlice";
import CommonTable from "@/app/components/CommonTable";

export default function ExpensesPage() {
  const dispatch = useDispatch();
  const { expenses = [], loading = false } = useSelector(expenseState) || {};
  const { staffList = [] } = useSelector(staffState) || {};

  useEffect(() => {
    dispatch(services.fetchExpenses());
    dispatch(services.fetchStaff());
  }, [dispatch]);

  const staffOptions = staffList.map((s) => ({
    value: s._id || s.id,
    label: s.name || (s.firstname && s.lastname ? `${s.firstname} ${s.lastname}` : s.email || "Unnamed Member"),
  }));

  const columns = [
    {
      key: "staffId",
      label: "Staff Member",
      sortable: true,
      render: (val, row) => {
        const staffObj = typeof val === "object" ? val : staffList.find((s) => s._id === val || s.id === val);
        return staffObj?.name || (staffObj?.firstname && staffObj?.lastname ? `${staffObj.firstname} ${staffObj.lastname}` : "-");
      },
    },
    { key: "date", label: "Date", sortable: true },
    { key: "type", label: "Expense Type", sortable: true },
    {
      key: "amount",
      label: "Amount",
      sortable: true,
      render: (val) => (val !== undefined && val !== null ? `₹${val}` : "-"),
    },
    { key: "description", label: "Description", sortable: false },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (val) => {
        const status = val || "Pending";
        const badgeStyles = {
          Pending: "bg-amber-50 text-amber-700 border-amber-100",
          Approved: "bg-emerald-50 text-emerald-700 border-emerald-100",
          Rejected: "bg-rose-50 text-rose-700 border-rose-100",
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
    { name: "staffId", label: "Staff Member", type: "select", options: staffOptions, required: true },
    { name: "date", label: "Date", type: "date", required: true },
    {
      name: "type",
      label: "Expense Type",
      type: "select",
      options: ["Travel", "Fuel", "Food", "Accommodation", "Others"],
      required: true,
    },
    { name: "amount", label: "Amount (₹)", type: "number", required: true },
    { name: "description", label: "Description", type: "text", required: false },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Pending", "Approved", "Rejected"],
      required: true,
    },
  ];

  const handleSave = async (item, mode) => {
    const payload = {
      staffId: item.staffId,
      date: item.date,
      type: item.type,
      amount: Number(item.amount),
      description: item.description || "",
      status: item.status || "Pending",
    };

    if (mode === "create") {
      await dispatch(services.createExpense(payload)).unwrap();
    } else {
      const expenseId = item._id || item.id;
      await dispatch(services.updateExpense({ expenseId, expenseData: payload })).unwrap();
    }
    dispatch(services.fetchExpenses());
  };

  const handleDelete = async (item) => {
    const expenseId = item._id || item.id;
    await dispatch(services.deleteExpense(expenseId)).unwrap();
    dispatch(services.fetchExpenses());
  };

  return (
    <div className="space-y-6">
      <CommonTable
        title="Expenses"
        columns={columns}
        data={expenses}
        loading={loading}
        formFields={formFields}
        onSave={handleSave}
        onDelete={handleDelete}
        addLabel="Add Expense"
        searchPlaceholder="Search expenses..."
      />
    </div>
  );
}
