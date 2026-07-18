import mongoose from "mongoose";

const formViewSchema = new mongoose.Schema({
  formId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Form',
    required: true
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
    required: true
  },
  companyId: {
    type: String,
    required: true
  },
  responses: mongoose.Schema.Types.Mixed
}, { timestamps: true });

const SubmittedForms = mongoose.models.SubmittedForms || mongoose.model('SubmittedForms', formViewSchema);

export default SubmittedForms;