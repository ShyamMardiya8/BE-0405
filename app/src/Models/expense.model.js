import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  companyId: {
    type: String,
    required: false,
    default: ""
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: false,
    default: "",
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
});

export const Expense = mongoose.models.expense || mongoose.model("expense", expenseSchema);
export default Expense;
