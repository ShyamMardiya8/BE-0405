import { NextResponse } from "next/server";
import { wrapHandler } from "@/app/src/utility/wrapHandler";
import auth from "@/app/src/Middleware/auth";
import SubmittedForms from "@/app/src/Models/formView.model";
import ResponseHandler from "@/app/src/utility/ResponseHandler";

export const dynamic = "force-dynamic";

export const GET = wrapHandler(async (req) => {
  await auth(req);
  const companyId = req.companyId;

  // Retrieve form submissions, populating staff and form info
  const submissions = await SubmittedForms.find({ companyId })
    .populate("staffId", "name firstname lastname")
    .populate("formId", "title sections")
    .sort({ createdAt: -1 });

  return NextResponse.json(
    new ResponseHandler("Submissions fetched successfully", 200, submissions, true),
    { status: 200 },
  );
});
