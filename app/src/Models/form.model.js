import mongoose from "mongoose";

const formSchema = new mongoose.Schema({
  companyId: {
      type: String,
      required: false,
      default: ""
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff"
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  fields: [{
    label: String,
    fieldType: String,
  }],
  sections: [{
    name: {
      type: String,
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    fields: [{
      label: {
        type: String,
        required: true,
      },
      fieldType: {
        type: String,
        required: true,
      },
      required: {
        type: Boolean,
        default: false,
      }
    }]
  }]
}, { timestamps: true });

const Form = mongoose.models.Form || mongoose.model('Form', formSchema);

export default Form;