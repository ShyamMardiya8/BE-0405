import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "../Slices/counterSlice";
import staffReducer from "../Slices/staffSlice";
import authReducer from "../Slices/authSlice";
import clientReducer from "../Slices/clientSlice";
import formReducer from "../Slices/formSlice";
import viewReducer from "../Slices/viewSlice";
import companyReducer from "../Slices/companySlice";
import visitReducer from "../Slices/visitSlice";
import taskReducer from "../Slices/taskSlice";
import expenseReducer from "../Slices/expenseSlice";

const store = () => {
  return configureStore({
    reducer: {
      counter: counterReducer,
      staff: staffReducer,
      auth: authReducer,
      client: clientReducer,
      form: formReducer,
      view: viewReducer,
      company: companyReducer,
      visit: visitReducer,
      task: taskReducer,
      expense: expenseReducer,
    },
  });
};
export default store;
