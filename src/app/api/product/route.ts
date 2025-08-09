import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model";
import dbConnect from "@/lib/connectDB";
import fs from "fs";
import path from "path";
import cloudinary from "@/lib/cloud";
import jwt from "jsonwebtoken";
import { ENV } from "@/app/config/config";
import mongoose from "mongoose";

export async function POST(request: NextRequest) {
  //accept post request from upload Product form component
  await dbConnect();

  try {
    const formData = await request.formData();

    const productName = formData.get("productName") as string;
    const productDescription = formData.get("productDescription") as string;
    const productLogoFile = formData.get("productLogo") as File;

    if (!productName || !productDescription) {
      return NextResponse.json(
        { message: "Product name and description are required." },
        { status: 400 }
      );
    }

    let productLogoUrl = "/productLogo.jpg"; 

    if (productLogoFile && productLogoFile instanceof File) {
      const localFilePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        productLogoFile.name
      );
      const fileBuffer = await productLogoFile.arrayBuffer();
      fs.writeFileSync(localFilePath, Buffer.from(fileBuffer));

      const result = await cloudinary.uploader.upload(localFilePath);
      productLogoUrl = result.secure_url;

      // Delete the local file after uploading
      fs.unlinkSync(localFilePath);
    }

    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authorization token is required." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, ENV.jwtSecret) as {
      id: string;
      email: string;
    };

    const company = await Company.findById(decoded.id);

    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Check if the company is verified
    if (!company.isVerified) {
      return NextResponse.json(
        { message: "Company is not verified. Please verify your account before uploading products." },
        { status: 403 }
      );
    }

    const newProduct = {
      _id: new mongoose.Types.ObjectId(),
      productName,
      productDescription,
      productLogo: productLogoUrl,
      productRatings: 0,
      isAcceptingMessages: true,
      feedbacks: [],
    };

    company.products!.push(newProduct);
    await company.save();

    return NextResponse.json(
      { message: "Product uploaded successfully.", product: newProduct },
      { status: 201 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error uploading product." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  //accept request from GET ALl Component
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
    const decoded = jwt.verify(token, ENV.jwtSecret) as {
      id: string;
      email: string;
    };

    // Find the company by ID and select only the products field
    const company = await Company.findById(decoded.id).select("products");

    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Extract the products array from the company
    const products = company.products;

    const hostUrl = ENV.hostUrl;

    return NextResponse.json(
      { message: "Products fetched successfully.", products, hostUrl },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error fetching products." },
      { status: 500 }
    );
  }
}
