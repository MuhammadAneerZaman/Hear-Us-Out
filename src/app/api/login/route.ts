import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model"; // Adjust the path as necessary
import dbConnect from "@/lib/connectDB";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ENV } from "@/app/config/config";

export async function POST(request: NextRequest) {
  // accept request from /login
  await dbConnect();

  console.log("Sign-In Route Hit!");

  try {
    const { email, password } = await request.json();

    // Check if email and password are provided
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    // Find the company by email
    const company = await Company.findOne({ email });
    if (!company) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Compare the provided password with the hashed password in the database
    const isPasswordValid = await bcrypt.compare(password, company.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Generate a JWT token
    const token = jwt.sign(
      { id: company._id, email: company.email },
      ENV.jwtSecret,
      { expiresIn: "10h" } 
    );

    // Save the token in the database
    company.token = token;
    await company.save();

   if(company.token == undefined){
    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 400 }
    );
   }

    console.log("Sign In Success");
    

    // Return the token and company details
    return NextResponse.json(
      {
        message: "Sign-in successful!",
        token
      },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error during sign-in." },
      { status: 500 }
    );
  }
}