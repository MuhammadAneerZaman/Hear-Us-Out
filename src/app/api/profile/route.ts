import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model"; // Adjust the path as necessary
import dbConnect from "@/lib/connectDB";
import jwt from "jsonwebtoken";
import { ALLOWED_FILE_TYPES, ENV, MAX_FILE_SIZE } from "@/app/config/config";
import path from "path";
import fs from "fs";
import cloudinary from "@/lib/cloud";
import bcrypt from "bcrypt";

export async function GET(request: NextRequest) {
  // Got Request From /dashboard/product
  await dbConnect();

  try {
    // Extract the token from the Authorization header
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authorization token is required." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1]; // Extract the token after "Bearer "

    

    // Verify the token
    const decoded = jwt.verify(token, ENV.jwtSecret) as { id: string; email: string };

    // Find the company by ID
    const company = await Company.findById(decoded.id).select("-password -token");

    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Return the company data
    return NextResponse.json(
      {
        message: "Company data fetched successfully.",
        company,
      },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error fetching company data." },
      { status: 500 }
    );
  }
}



export async function PUT(request: NextRequest) {
  await dbConnect();

  try {
    // Get authorization token
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authorization token is required." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, ENV.jwtSecret) as { id: string; email: string };

    // Find the company by ID
    const company = await Company.findById(decoded.id);
    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    
    // Get form fields
    const address = formData.get("address") as string;
    const phone = formData.get("phone") as string;
    const websiteUrl = formData.get("websiteUrl") as string;
    const industryType = formData.get("industryType") as string;
    const description = formData.get("description") as string;
    const password = formData.get("password") as string;
    const logoFile = formData.get("logo") as File;

    // Update company fields if provided
    if (address) company.address = address;
    if (phone) company.phone = phone;
    if (websiteUrl) company.websiteUrl = websiteUrl;
    if (industryType) company.industryType = industryType;
    if (description) company.description = description;

    // Handle password update if provided
    if (password && password.trim() !== "") {
      // Hash the new password
      const hashedPassword = await bcrypt.hash(password, 10);
      company.password = hashedPassword;
    }

    // Handle logo file upload if provided
    if (logoFile && logoFile instanceof File) {
      // Validate file size
      if (logoFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { message: "File size exceeds the limit of 5 MB." },
          { status: 400 }
        );
      }

      // Validate file type
      if (!ALLOWED_FILE_TYPES.includes(logoFile.type)) {
        return NextResponse.json(
          {
            message: "Invalid file type. Only JPEG and PNG are allowed.",
          },
          { status: 400 }
        );
      }

      // Save file locally temporarily
      const localFilePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        logoFile.name
      );
      const fileBuffer = await logoFile.arrayBuffer();
      fs.writeFileSync(localFilePath, Buffer.from(fileBuffer));

      // Upload to cloudinary
      const result = await cloudinary.uploader.upload(localFilePath);
      company.companyLogo = result.secure_url;

      // Delete the local file after uploading
      fs.unlinkSync(localFilePath);
    }

    // Save the updated company
    await company.save();

    return NextResponse.json(
      { 
        message: "Company details updated successfully.",
        company: {
          _id: company._id,
          companyName: company.companyName,
          email: company.email,
          address: company.address,
          phone: company.phone,
          websiteUrl: company.websiteUrl,
          industryType: company.industryType,
          description: company.description,
          companyLogo: company.companyLogo,
          isVerified: company.isVerified
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating company details:", error);
    return NextResponse.json(
      { message: "Error updating company details." },
      { status: 500 }
    );
  }
}


// export async function PUT(request: NextRequest) {
//   // Got Request From /dashboard/product from component update company form
//   await dbConnect();

//   try {
//     // Extract the token from the Authorization header
//     const authHeader = request.headers.get("Authorization");
//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return NextResponse.json(
//         { message: "Authorization token is required." },
//         { status: 401 }
//       );
//     }

//     const token = authHeader.split(" ")[1]; // Extract the token after "Bearer "

//     // Verify the token
//     const decoded = jwt.verify(token, ENV.jwtSecret) as { id: string; email: string };

//     // Find the company by ID
//     const company = await Company.findById(decoded.id);

//     if (!company) {
//       return NextResponse.json(
//         { message: "Company not found." },
//         { status: 404 }
//       );
//     }

//     // Parse the form data
//     const formData = await request.formData();

//     // Extract fields from the form data
//     const address = formData.get("address") as string;
//     const phone = formData.get("phone") as string;
//     const websiteUrl = formData.get("websiteUrl") as string;
//     const industryType = formData.get("industryType") as string;
//     const description = formData.get("description") as string;
//     const password = formData.get("password") as string;
//     const logoFile = formData.get("logo") as File;

//     // Handle the file upload
//     let profilePictureUrl = company.companyLogo;
//     if (logoFile && logoFile instanceof File) {
//       // Validate file
//       if (logoFile.size > MAX_FILE_SIZE) {
//         return NextResponse.json(
//           { message: "File size exceeds the limit of 5 MB." },
//           { status: 400 }
//         );
//       }

//       if (!ALLOWED_FILE_TYPES.includes(logoFile.type)) {
//         return NextResponse.json(
//           { message: "Invalid file type. Only JPEG and PNG are allowed." },
//           { status: 400 }
//         );
//       }

//       // Upload the new logo to Cloudinary
//       const localFilePath = path.join(
//         process.cwd(),
//         "public",
//         "uploads",
//         logoFile.name
//       );
//       const fileBuffer = await logoFile.arrayBuffer();
//       fs.writeFileSync(localFilePath, Buffer.from(fileBuffer));

//       const result = await cloudinary.uploader.upload(localFilePath);
//       profilePictureUrl = result.secure_url;

//       // Delete the local file after uploading
//       fs.unlinkSync(localFilePath);
//     }

//     // Hash the new password if provided
//     let hashedPassword = company.password;
//     if (password) {
//       hashedPassword = await bcrypt.hash(password, 10);
//     }

//     // Update the company details
//     company.address = address;
//     company.phone = phone;
//     company.websiteUrl = websiteUrl;
//     company.industryType = industryType;
//     company.description = description;
//     company.password = hashedPassword;
//     company.companyLogo = profilePictureUrl;

//     await company.save();

//     return NextResponse.json(
//       { message: "Company details updated successfully.", company },
//       { status: 200 }
//     );
//   } catch (error) {
//     console.log("Error: ", error);
//     return NextResponse.json(
//       { message: "Error updating company details." },
//       { status: 500 }
//     );
//   }
// }