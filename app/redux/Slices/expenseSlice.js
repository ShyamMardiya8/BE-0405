import { createSlice } from "@reduxjs/toolkit";
import services from "../../features/index";

const initialState = {
  expenses: [],
  loading: false,
  error: null,
};

const expenseSlice = createSlice({
  name: "expense",
  initialState,
  reducers: {
    clearExpenseError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Expenses
      .addCase(services.fetchExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.fetchExpenses.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.expenses = action.payload.data;
        }
      })
      .addCase(services.fetchExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Create Expense
      .addCase(services.createExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.createExpense.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.expenses.push(action.payload.data);
        }
      })
      .addCase(services.createExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update Expense
      .addCase(services.updateExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.updateExpense.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          const updatedExpense = action.payload.data;
          const index = state.expenses.findIndex(
            (e) =>
              e._id === updatedExpense._id ||
              e.id === updatedExpense._id ||
              e._id === updatedExpense.id ||
              e.id === updatedExpense.id
          );
          if (index !== -1) {
            state.expenses[index] = updatedExpense;
          }
        }
      })
      .addCase(services.updateExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Delete Expense
      .addCase(services.deleteExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(services.deleteExpense.fulfilled, (state, action) => {
        state.loading = false;
        const { expenseId } = action.payload;
        state.expenses = state.expenses.filter(
          (e) => e._id !== expenseId && e.id !== expenseId
        );
      })
      .addCase(services.deleteExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearExpenseError } = expenseSlice.actions;
export default expenseSlice.reducer;

export const expenseState = (state) => state.expense;
