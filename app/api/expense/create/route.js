import { NextResponse } from "next/server";
import { wrapHandler } from "@/app/src/utility/wrapHandler";
import expenseService from "@/app/src/Service/expense.service";
import auth from "@/app/src/Middleware/auth";
import {
  validateBody,
  expenseCreateSchema,
} from "@/app/src/utility/Validators";
import ResponseHandler from "@/app/src/utility/ResponseHandler";

export const POST = wrapHandler(async (req) => {
  await auth(req);
  const body = await req.json();
  const companyId = req.companyId;
  const updatedBody = {
    ...body,
    companyId
  }
  const validatedData = validateBody(updatedBody, expenseCreateSchema);
  const newRecord = await expenseService.createExpense(validatedData);
  return NextResponse.json(
    new ResponseHandler("Created Successfully", 200, newRecord, true),
    { status: 201 },
  );
});
