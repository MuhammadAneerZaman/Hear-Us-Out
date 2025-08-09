import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model"; // Adjust the path as necessary
import dbConnect from "@/lib/connectDB";

export async function POST(request: NextRequest) {
  // accept request from /verify
  await dbConnect();

  console.log("Verification Route Hit!");

  try {
    const { email, code } = await request.json();

    // Find the company by email
    const company = await Company.findOne({ email });
    if (!company) {
      return NextResponse.json(
        { message: "No company found with this email." },
        { status: 400 }
      );
    }

    // Check if the verification code matches
    if (company.verifyCode !== code) {
      return NextResponse.json(
        { message: "Invalid verification code." },
        { status: 400 }
      );
    }

    // Update the company to mark it as verified
    company.isVerified = true;
    await company.save();

    return NextResponse.json(
      { message: "Verification successful!" },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error during verification." },
      { status: 500 }
    );
  }
}