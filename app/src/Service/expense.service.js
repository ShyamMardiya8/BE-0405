import expenseRepo from "../Repo/expense.repo";
import ApiErrorHandler from "../utility/ApiErrorHandler";

export const expenseService = {
  createExpense: async (expenseData) => {
    try {
      const record = await expenseRepo.createExpense(expenseData);
      return record;
    } catch (error) {
      console.error(error, "Error while creating expense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },

  readExpense: async (query = {}) => {
    try {
      const records = await expenseRepo.readExpense(query);
      return records;
    } catch (error) {
      console.error(error, "Error while reading expense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },

  updateExpense: async (id, body) => {
    try {
      const record = await expenseRepo.updateExpense(id, body);
      return record;
    } catch (error) {
      console.error(error, "Error while updating expense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },

  deleteExpense: async (id) => {
    try {
      const record = await expenseRepo.deleteExpense(id);
      return record;
    } catch (error) {
      console.error(error, "Error while deleting expense");
      throw new ApiErrorHandler(error.message, 500);
    }
  },
};

export default expenseService;
