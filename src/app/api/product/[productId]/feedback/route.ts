import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import Company from "@/schema/Company.model";
import dbConnect from "@/lib/connectDB";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  // Accept request from feedback component form
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { productId } = await context.params;
  const { content, rating } = await request.json();

  try {
    const company = await Company.findOne({ "products._id": productId });

    if (!company) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const product = company.products!.id(productId);

    if (!product!.isAcceptingMessages) {
      return NextResponse.json(
        { message: "Product is not accepting messages" },
        { status: 400 }
      );
    }

    product!.feedbacks!.push({
      sender: session.user?.email || "Anonymous",
      content,
      rating,
      sentAt: new Date(),
    });

    await company.save();

    return NextResponse.json(
      { message: "Feedback submitted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error submitting feedback:", error);
    return NextResponse.json(
      { message: "Error submitting feedback" },
      { status: 500 }
    );
  }
}
