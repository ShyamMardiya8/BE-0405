"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import services from "@/app/features";
import { customerState } from "@/app/redux/Slices/clientSlice";
import CommonTable from "@/app/components/CommonTable";

export default function CustomersPage() {
  const dispatch = useDispatch();
  const { clients = [], loading = false } = useSelector(customerState) || {};
  console.info("🚀 ~ CustomersPage ~ clients:", clients)

  useEffect(() => {
    dispatch(services.fetchClients());
  }, [dispatch]);

  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "phoneNumber", label: "Phone Number", sortable: true },
    { key: "location", label: "Location", sortable: true },
    { key: "website", label: "Website", sortable: true },
  ];

  const formFields = [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "phoneNumber", label: "Phone Number", type: "number", required: true },
    { name: "location", label: "Location", type: "text", required: true },
    { name: "website", label: "Website", type: "text", required: true },
  ];

  const handleSave = async (item, mode) => {
    if (mode === "create") {
      // Validate that phoneNumber is a number
      const payload = {
        ...item,
        phoneNumber: Number(item.phoneNumber)
      };
      await dispatch(services.createClient(payload)).unwrap();
    } else {
      const clientId = item._id || item.id;
      const payload = {
        name: item.name,
        email: item.email,
        phoneNumber: Number(item.phoneNumber),
        location: item.location,
        website: item.website,
      };
      await dispatch(services.updateClient({ clientId, clientData: payload })).unwrap();
    }
    dispatch(services.fetchClients());
  };

  const handleDelete = async (item) => {
    const clientId = item._id || item.id;
    await dispatch(services.deleteClient(clientId)).unwrap();
    dispatch(services.fetchClients());
  };

  return (
    <div className="space-y-6">
      <CommonTable
        title="Customers"
        columns={columns}
        data={clients}
        loading={loading}
        formFields={formFields}
        onSave={handleSave}
        onDelete={handleDelete}
        addLabel="Add Customer"
        searchPlaceholder="Search customers..."
      />
    </div>
  );
}
