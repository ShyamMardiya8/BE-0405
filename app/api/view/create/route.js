import { NextResponse } from "next/server";
import { wrapHandler } from "@/app/src/utility/wrapHandler";
import viewService from "@/app/src/Service/view.service";
import auth from "@/app/src/Middleware/auth";
import ResponseHandler from "@/app/src/utility/ResponseHandler";

export const POST = wrapHandler(async (req) => {
  const staff = await auth(req);
  const formBody = await req.json();
  
  // Support both new formId structure and legacy staffId (as Form ID) structure
  const formId = formBody.formId || formBody.staffId;
  const staffId = staff._id;
  const companyId = staff.companyId;

  const fetchedForm = await viewService.submitForm({
    formId,
    staffId,
    companyId,
    responses: formBody.responses
  });
  return NextResponse.json(
    new ResponseHandler("Form response submitted successfully", 200, fetchedForm, true),
    { status: 200 },
  );
});
