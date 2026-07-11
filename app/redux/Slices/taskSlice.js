import { createSlice } from "@reduxjs/toolkit";
import services from "../../features/index";

const initialState = {
  tasksList: [],
  loading: false,
  error: null,
};

const taskSlice = createSlice({
  name: "task",
  initialState,
  reducers: {
    clearTaskError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Tasks
      .addCase(services.fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.tasksList = action.payload.data;
        }
      })
      .addCase(services.fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Create Task
      .addCase(services.createTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.createTask.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.tasksList.push(action.payload.data);
        }
      })
      .addCase(services.createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update Task
      .addCase(services.updateTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.updateTask.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          const updatedTask = action.payload.data;
          const index = state.tasksList.findIndex(
            (t) => t._id === updatedTask._id || t.id === updatedTask._id || t._id === updatedTask.id || t.id === updatedTask.id
          );
          if (index !== -1) {
            state.tasksList[index] = updatedTask;
          }
        }
      })
      .addCase(services.updateTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Delete Task
      .addCase(services.deleteTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        const { taskId } = action.payload;
        state.tasksList = state.tasksList.filter((t) => t._id !== taskId && t.id !== taskId);
      })
      .addCase(services.deleteTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearTaskError } = taskSlice.actions;
export default taskSlice.reducer;

export const taskState = (state) => state.task;
