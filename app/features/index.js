import { createAsyncThunk } from "@reduxjs/toolkit";
import { apiFetch } from "../src/utility/apiClient";

const services = {
  loginUser: createAsyncThunk(
    "auth/loginUser",
    async ({ email, password }, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });

        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Login failed");
      }
    },
  ),

  registerUser: createAsyncThunk(
    "auth/registerUser",
    async (userData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(userData),
        });

        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Registration failed");
      }
    },
  ),

  fetchClients: createAsyncThunk(
    "client/fetchClients",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/client/read");
        return response; // ResponseHandler payload: { data: [...] }
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch clients");
      }
    },
  ),
  createClient: createAsyncThunk(
    "client/createClient",
    async (clientData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/client/create", {
          method: "POST",
          body: JSON.stringify(clientData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to create client");
      }
    },
  ),
  updateClient: createAsyncThunk(
    "client/updateClient",
    async ({ clientId, clientData }, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/client/update?id=${clientId}`, {
          method: "PUT",
          body: JSON.stringify(clientData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to update client");
      }
    },
  ),
  deleteClient: createAsyncThunk(
    "client/deleteClient",
    async (clientId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/client/delete?id=${clientId}`, {
          method: "DELETE",
        });
        return { clientId, response }; // Return deleted ID so it can be filtered out
      } catch (error) {
        return rejectWithValue(error.message || "Failed to delete client");
      }
    },
  ),
  fetchForms: createAsyncThunk(
    "form/fetchForms",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/form/read");
        return response; // ResponseHandler payload: { data: [...] }
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch forms");
      }
    },
  ),
  createForm: createAsyncThunk(
    "form/createForm",
    async (formData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/form/create", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(
          error.message || "Failed to create form template",
        );
      }
    },
  ),
  updateForm: createAsyncThunk(
    "form/updateForm",
    async ({ formId, formData }, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/form/update?id=${formId}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(
          error.message || "Failed to update form template",
        );
      }
    },
  ),
  deleteForm: createAsyncThunk(
    "form/deleteForm",
    async (formId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/form/delete?id=${formId}`, {
          method: "DELETE",
        });
        return { formId, response };
      } catch (error) {
        return rejectWithValue(
          error.message || "Failed to delete form template",
        );
      }
    },
  ),
  fetchStaff: createAsyncThunk(
    "staff/fetchStaff",
    async (_, { rejectWithValue }) => {
      try {
        // API endpoint as requested
        const response = await apiFetch("/api/staff/read");
        return response; // ResponseHandler payload: { message, status, data, success }
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch staff data");
      }
    },
  ),
  fetchStaffByEmail: createAsyncThunk(
    "staff/fetchStaffByEmail",
    async (_, { rejectWithValue }) => {
      try {
        // API endpoint as requested
        const response = await apiFetch("/api/staff/readByemail");
        return response; // ResponseHandler payload: { message, status, data, success }
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch staff data");
      }
    },
  ),
  createStaff: createAsyncThunk(
    "staff/createStaff",
    async (staffData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/staff/create", {
          method: "POST",
          body: JSON.stringify(staffData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to create staff");
      }
    },
  ),
  updateStaff: createAsyncThunk(
    "staff/updateStaff",
    async ({ staffId, staffData }, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/staff/update?id=${staffId}`, {
          method: "PUT",
          body: JSON.stringify(staffData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to update staff");
      }
    },
  ),
  deleteStaff: createAsyncThunk(
    "staff/deleteStaff",
    async (staffId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/staff/delete?id=${staffId}`, {
          method: "DELETE",
        });
        return { staffId, response };
      } catch (error) {
        return rejectWithValue(error.message || "Failed to delete staff");
      }
    },
  ),
  fetchView: createAsyncThunk(
    "view/fetchView",
    async (formId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/view/read?id=${formId}`);
        return response; // ResponseHandler payload: { data: {...} }
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch form view");
      }
    },
  ),
  submitView: createAsyncThunk(
    "view/submitView",
    async (submissionData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/view/create", {
          method: "POST",
          body: JSON.stringify(submissionData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(
          error.message || "Failed to submit form view",  
        )
      }
    }
  ),
  fetchSubmissions: createAsyncThunk(
    "view/fetchSubmissions",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/view/submissions");
        return response;
      } catch (error) {
        return rejectWithValue(
          error.message || "Failed to fetch form submissions"
        );
      }
    }
  ),
  onboardCompany: createAsyncThunk(
    "company/onboardCompany",
    async (onboardData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/company/onboard", {
          method: "POST",
          body: JSON.stringify(onboardData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Company onboarding failed");
      }
    },
  ),
  fetchCompanyDetails: createAsyncThunk(
    "company/fetchCompanyDetails",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/company/details");
        return response; // ResponseHandler payload: { data: {...} }
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch company details");
      }
    },
  ),
  fetchVisits: createAsyncThunk(
    "visit/fetchVisits",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/visit/read");
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch visits");
      }
    },
  ),
  createVisit: createAsyncThunk(
    "visit/createVisit",
    async (visitData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/visit/create", {
          method: "POST",
          body: JSON.stringify(visitData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to create visit");
      }
    },
  ),
  updateVisit: createAsyncThunk(
    "visit/updateVisit",
    async ({ visitId, visitData }, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/visit/update?id=${visitId}`, {
          method: "PUT",
          body: JSON.stringify(visitData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to update visit");
      }
    },
  ),
  deleteVisit: createAsyncThunk(
    "visit/deleteVisit",
    async (visitId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/visit/delete?id=${visitId}`, {
          method: "DELETE",
        });
        return { visitId, response };
      } catch (error) {
        return rejectWithValue(error.message || "Failed to delete visit");
      }
    },
  ),
  fetchTasks: createAsyncThunk(
    "task/fetchTasks",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/task/read");
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch tasks");
      }
    },
  ),
  createTask: createAsyncThunk(
    "task/createTask",
    async (taskData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/task/create", {
          method: "POST",
          body: JSON.stringify(taskData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to create task");
      }
    },
  ),
  updateTask: createAsyncThunk(
    "task/updateTask",
    async ({ taskId, taskData }, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/task/update?id=${taskId}`, {
          method: "PUT",
          body: JSON.stringify(taskData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to update task");
      }
    },
  ),
  deleteTask: createAsyncThunk(
    "task/deleteTask",
    async (taskId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/task/delete?id=${taskId}`, {
          method: "DELETE",
        });
        return { taskId, response };
      } catch (error) {
        return rejectWithValue(error.message || "Failed to delete task");
      }
    },
  ),
  fetchExpenses: createAsyncThunk(
    "expense/fetchExpenses",
    async (_, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/expense/read");
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to fetch expenses");
      }
    },
  ),
  createExpense: createAsyncThunk(
    "expense/createExpense",
    async (expenseData, { rejectWithValue }) => {
      try {
        const response = await apiFetch("/api/expense/create", {
          method: "POST",
          body: JSON.stringify(expenseData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to create expense");
      }
    },
  ),
  updateExpense: createAsyncThunk(
    "expense/updateExpense",
    async ({ expenseId, expenseData }, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/expense/update?id=${expenseId}`, {
          method: "PUT",
          body: JSON.stringify(expenseData),
        });
        return response;
      } catch (error) {
        return rejectWithValue(error.message || "Failed to update expense");
      }
    },
  ),
  deleteExpense: createAsyncThunk(
    "expense/deleteExpense",
    async (expenseId, { rejectWithValue }) => {
      try {
        const response = await apiFetch(`/api/expense/delete?id=${expenseId}`, {
          method: "DELETE",
        });
        return { expenseId, response };
      } catch (error) {
        return rejectWithValue(error.message || "Failed to delete expense");
      }
    },
  ),
};

export default services;
