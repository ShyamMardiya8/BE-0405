import { NextResponse } from "next/server";
import { wrapHandler } from "@/app/src/utility/wrapHandler";
import formService from "@/app/src/Service/form.service";
import auth from "@/app/src/Middleware/auth";
import {
  validateBody,
  formBuilderValidation,
} from "@/app/src/utility/Validators";
import ResponseHandler from "@/app/src/utility/ResponseHandler";

export const POST = wrapHandler(async (req) => {
  const staff = await auth(req);
  const body = await req.json();
  const companyId = req.companyId;
  const updatedBody = {
    ...body,
    companyId,
    staffId: body.staffId || staff._id.toString(),
  };
  const validatedData = validateBody(updatedBody, formBuilderValidation);
  const createdForm = await formService.createForm(validatedData);
  return NextResponse.json(
    new ResponseHandler("Form Created Successfully", 200, createdForm, true),
    { status: 200 },
  );
});
