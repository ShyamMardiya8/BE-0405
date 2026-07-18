import { createSlice } from "@reduxjs/toolkit";
import services from "../../features/index";

const initialState = {
  visits: [],
  loading: false,
  error: null,
};

const visitSlice = createSlice({
  name: "visit",
  initialState,
  reducers: {
    clearVisitError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Visits
      .addCase(services.fetchVisits.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.fetchVisits.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.visits = action.payload.data;
        }
      })
      .addCase(services.fetchVisits.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Create Visit
      .addCase(services.createVisit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.createVisit.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.visits.push(action.payload.data);
        }
      })
      .addCase(services.createVisit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update Visit
      .addCase(services.updateVisit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.updateVisit.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          const updatedVisit = action.payload.data;
          const index = state.visits.findIndex(
            (v) => v._id === updatedVisit._id || v.id === updatedVisit._id || v._id === updatedVisit.id || v.id === updatedVisit.id
          );
          if (index !== -1) {
            state.visits[index] = updatedVisit;
          }
        }
      })
      .addCase(services.updateVisit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Delete Visit
      .addCase(services.deleteVisit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.deleteVisit.fulfilled, (state, action) => {
        state.loading = false;
        const { visitId } = action.payload;
        state.visits = state.visits.filter((v) => v._id !== visitId && v.id !== visitId);
      })
      .addCase(services.deleteVisit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearVisitError } = visitSlice.actions;
export default visitSlice.reducer;

export const visitState = (state) => state.visit;
