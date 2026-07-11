import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import services from "../../features/index";

// Fallback CRM/HRM mock tracking data
const initialState = {
  staffList: [],
  loading: false,
  error: null,
};

const staffSlice = createSlice({
  name: "staff",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(services.fetchStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.fetchStaff.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.staffList = action.payload.data;
        }
      })
      .addCase(services.fetchStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      
      // Create Staff
      .addCase(services.createStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.createStaff.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.staffList.push(action.payload.data);
        }
      })
      .addCase(services.createStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update Staff
      .addCase(services.updateStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.updateStaff.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          const updatedStaff = action.payload.data;
          const index = state.staffList.findIndex(
            (s) =>
              (s._id && s._id === updatedStaff._id) ||
              (s.id && s.id === updatedStaff._id) ||
              (s.id && s.id === updatedStaff.id) ||
              (s._id && s._id === updatedStaff.id)
          );
          if (index !== -1) {
            state.staffList[index] = { ...state.staffList[index], ...updatedStaff };
          }
        }
      })
      .addCase(services.updateStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Delete Staff
      .addCase(services.deleteStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.deleteStaff.fulfilled, (state, action) => {
        state.loading = false;
        const { staffId } = action.payload;
        state.staffList = state.staffList.filter(
          (s) => s._id !== staffId && s.id !== staffId
        );
      })
      .addCase(services.deleteStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export default staffSlice.reducer;

export const staffState = (state) => state.staff