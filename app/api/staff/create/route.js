import { NextResponse } from "next/server";
import { wrapHandler } from "@/app/src/utility/wrapHandler";
import { staffService } from "@/app/src/Service/staff.service";
import auth from "@/app/src/Middleware/auth";
import {
  validateBody,
  staffValidatorSchema,
} from "@/app/src/utility/Validators";
import ResponseHandler from "@/app/src/utility/ResponseHandler";
import { nanoid } from "nanoid";

export const POST = wrapHandler(async (req) => {
  await auth(req);
  const body = await req.json();
  const companyId = req.companyId;
  const updatedBody = {
    ...body,
    companyId
  }
debugger
  // console.log("this api has been called")
  const validatedData = validateBody(updatedBody, staffValidatorSchema);
  console.info("🚀 ~ validatedData:", validatedData)
  // return
  const employee = await staffService.addEmployee(updatedBody);
  return NextResponse.json(
    new ResponseHandler("Created successfully", 200, employee, true),
    { status: 201 },
  );
});
