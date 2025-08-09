import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model";
import dbConnect from "@/lib/connectDB";
import jwt from "jsonwebtoken";
import { ENV } from "@/app/config/config";
import path from "path";
import fs from "fs";
import cloudinary from "@/lib/cloud";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  // accept request from get all component component
  await dbConnect();

  try {
    // Access the productId from params
    const { productId } = await context.params;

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
    const company = await Company.findById(decoded.id);

    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Find the product by ID
    const product = company.products!.find((p) => p._id.toString() === productId);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    // Toggle the isAcceptingMessages field
    product.isAcceptingMessages = !product.isAcceptingMessages;

    // Save the updated company document
    await company.save();

    return NextResponse.json(
      { message: "Product updated successfully.", product },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error updating product." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
   context: { params: Promise<{ productId: string }> }
) {
  //accept request from Product Update component
  await dbConnect();

  try {
    const { productId } = await context.params;

    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authorization token is required." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, ENV.jwtSecret) as { id: string; email: string };

    const company = await Company.findById(decoded.id);
    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    const product = company.products!.find((p) => p._id.toString() === productId);
    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const productDescription = formData.get("productDescription") as string;
    const productLogoFile = formData.get("productLogo") as File;

    if (productDescription) product.productDescription = productDescription;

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
      product.productLogo = result.secure_url;

      fs.unlinkSync(localFilePath);
    }

    await company.save();

    return NextResponse.json(
      { message: "Product updated successfully.", product },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error updating product." },
      { status: 500 }
    );
  }
}


export async function GET(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  await dbConnect();

  try {
    // Access the productId from params
    const { productId } = await context.params;

    // Find the company that has a product with the given productId
    const company = await Company.findOne({ "products._id": productId });

    if (!company) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    // Find the specific product within the company's products array
    const product = company.products!.find((p) => p._id.toString() === productId);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    // Extract the necessary company details
    const companyDetails = {
      companyName: company.companyName,
      companyLogo: company.companyLogo,
      email: company.email,
      address: company.address,
      websiteUrl: company.websiteUrl,
      industryType: company.industryType,
      description: company.description,
    };

    // Return the product and company details
    return NextResponse.json(
      { product, company: companyDetails },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error fetching product data." },
      { status: 500 }
    );
  }
}


export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  await dbConnect();

  try {
    const { productId } =  await context.params;

    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authorization token is required." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, ENV.jwtSecret) as { id: string; email: string };

    const company = await Company.findById(decoded.id);
    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Find the index of the product to be deleted
    const productIndex = company.products!.findIndex(
      (p) => p._id.toString() === productId
    );

    if (productIndex === -1) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    // Remove the product from the array
    company.products!.splice(productIndex, 1);

    await company.save();

    return NextResponse.json(
      { message: "Product deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error deleting product." },
      { status: 500 }
    );
  }
}