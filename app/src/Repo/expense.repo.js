import { errMessage } from "../constant";
import Expense from "../Models/expense.model";
import ApiErrorHandler from "../utility/ApiErrorHandler";

export const expenseRepo = {
  createExpense: async (expenseData) => {
    try {
      const expense = await Expense.create(expenseData);
      if (!expense) {
        throw new ApiErrorHandler(errMessage.create, 500);
      }
      return expense;
    } catch (error) {
      if (error instanceof ApiErrorHandler) {
        throw error;
      }
      console.error(error, "expenseRepo.createExpense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },

  readExpense: async (query = {}) => {
    try {
      const readExpense = await Expense.find(query);
      if (!readExpense) {
        throw new ApiErrorHandler(errMessage.get, 404);
      }
      return readExpense;
    } catch (error) {
      console.error(error, "expenseRepo.readExpense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },

  updateExpense: async (queryOrId, body) => {
    try {
      const filter =
        typeof queryOrId === "string" ? { _id: queryOrId } : queryOrId;
      const updateExpense = await Expense.findOneAndUpdate(filter, body, {
        new: true,
      });
      if (!updateExpense) {
        throw new ApiErrorHandler("Expense record not found", 404);
      }
      return updateExpense;
    } catch (error) {
      if (error instanceof ApiErrorHandler) {
        throw error;
      }
      console.error(error, "expenseRepo.updateExpense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },

  deleteExpense: async (id) => {
    try {
      const deleteExpense = await Expense.findByIdAndDelete(id);
      if (!deleteExpense) {
        throw new ApiErrorHandler(errMessage.delete, 500);
      }
      return deleteExpense;
    } catch (error) {
      console.error(error, "expenseRepo.deleteExpense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },
};

export default expenseRepo;
