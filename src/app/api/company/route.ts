import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model"; // Adjust the path as necessary
import fs from "fs";
import path from "path";
import dbConnect from "@/lib/connectDB";
import { generateVerificationCode } from "@/utils/verifyCode";
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from "@/app/config/config";
import cloudinary from "@/lib/cloud";
import bcrypt from "bcrypt";
import sendMail from "@/lib/nodemailer";

// import { ENV } from "@/app/config/config";
// import sendMail from "@/lib/nodemailer";

export async function POST(request: NextRequest) {
  // Got request from /registration/company
  await dbConnect();

  console.log("Route Hit!");

  try {
    const formData = await request.formData();

    const companyName = formData.get("companyName") as string;
    const address = formData.get("address") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const websiteUrl = formData.get("websiteUrl") as string;
    const industryType = formData.get("industryType") as string;
    const description = formData.get("description") as string;
    const password = formData.get("password") as string;
    const verifyCode = generateVerificationCode();
    const verifyCodeExpiry = new Date(Date.now() + 3600000);

    // Check if email already exists
    const existingCompany = await Company.findOne({ email });
    if (existingCompany) {
      return NextResponse.json(
        { message: "Email already exists. Please use a different email." },
        { status: 400 }
      );
    }

    // Handle the file upload
    const logoFile = formData.get("logo") as File;

    if (logoFile && logoFile instanceof File) {
      // Validate file
      if (logoFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { message: "File size exceeds the limit of 5 MB." },
          { status: 400 }
        );
      }

      if (logoFile && !ALLOWED_FILE_TYPES.includes(logoFile.type)) {
        return NextResponse.json(
          {
            message: "Invalid file type. Only JPEG and PNG are allowed.",
          },
          { status: 400 }
        );
      }
    }

    let profilePictureUrl;
    if (logoFile && logoFile instanceof File) {
      const localFilePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        logoFile.name
      );
      const fileBuffer = await logoFile.arrayBuffer();
      fs.writeFileSync(localFilePath, Buffer.from(fileBuffer));

      const result = await cloudinary.uploader.upload(localFilePath);
      console.log("Result ::: ", result);

      profilePictureUrl = result.secure_url;

      // Delete the local file after uploading
      fs.unlinkSync(localFilePath);
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new company document
    const newCompany = new Company({
      companyName,
      companyLogo: profilePictureUrl,
      address,
      email,
      phone, // Add phone field
      websiteUrl,
      industryType,
      description,
      password: hashedPassword, // Save hashed password
      verifyCode,
      verifyCodeExpiry,
      isVerified: false,
    });

    await newCompany.save();

    const emailSubject = "Verify Your Account";
    const emailBody = `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #4CAF50;">Welcome to Our Platform!</h2>
        <p>Dear ${companyName},</p>
        <p>Thank you for registering with us. To complete your registration, please verify your email address by entering the following verification code:</p>
        <p style="font-size: 24px; font-weight: bold; color: #4CAF50;">${verifyCode}</p>
        <p>This code will expire in <strong>1 hour</strong>.</p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,</p>
        <p><strong>Your Company Name</strong></p>
      </div>
    `;

    await sendMail(email, emailSubject, emailBody);

    return NextResponse.json(
      { message: "Company created successfully! Verification email sent." },
      { status: 201 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error creating company" },
      { status: 500 }
    );
  }
}
