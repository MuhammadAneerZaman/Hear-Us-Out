import { NextRequest, NextResponse } from "next/server";
import Company from "@/schema/Company.model";
import dbConnect from "@/lib/connectDB";
import jwt from "jsonwebtoken";
import { ENV } from "@/app/config/config";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  // accept request from /dashboard/[productId]
  await dbConnect();

  try {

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
    const decoded = jwt.verify(token, ENV.jwtSecret) as {
      id: string;
      email: string;
    };

    // Find the company by ID
    const company = await Company.findById(decoded.id);

    if (!company) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    // Find the product by ID
    const product = company.products!.find(
      (p) => p._id.toString() === productId
    );

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    // console.log("Product ::: ",product);

    // Return the feedbacks for the product
    return NextResponse.json(
      { message: "Feedbacks fetched successfully.", feedbacks: product.feedbacks },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Error fetching feedbacks." },
      { status: 500 }
    );
  }
}


