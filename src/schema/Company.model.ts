import mongoose, { Document, Model, Schema, Types } from 'mongoose';

interface IFeedback {
  _id?: mongoose.Types.ObjectId;
  sender: string;
  content: string;
  sentAt: Date;
  rating: number; 
}

interface IProduct {
  _id: mongoose.Types.ObjectId;
  productName: string;
  productDescription: string;
  productRatings: number; 
  isAcceptingMessages: boolean;
  productLogo?: string;
  feedbacks?: IFeedback[];
}

interface ICompany extends Document {
  _id: mongoose.Types.ObjectId;
  companyName: string;
  companyLogo?: string;
  address: string;
  verifyCode: string;
  isVerified: boolean;
  verifyCodeExpiry: Date;
  phone: string;
  email: string;
  websiteUrl?: string;
  industryType: string;
  description: string;
  password: string;
  token: string;
  products?: Types.DocumentArray<IProduct>;
}

// Define the Feedback schema
const feedbackSchema = new Schema<IFeedback>({
  sender: { type: String, required: true },
  content: { type: String, required: true },
  sentAt: { type: Date, default: Date.now },
  rating: { type: Number, required: true, min: 1, max: 5 }, 
});

// Define the Product schema
const productSchema = new Schema<IProduct>({
  productName: { type: String, required: true },
  productDescription: { type: String, required: true },
  productRatings: { type: Number, required: true, default: 0 },
  isAcceptingMessages: { type: Boolean, default: true },
  productLogo: { type: String, default: "/productLogo.jpg" },
  feedbacks: [feedbackSchema],
});

// Define the Company schema
const companySchema: Schema<ICompany> = new Schema(
  {
    companyName: { type: String, required: true },
    companyLogo: { type: String, default: "/companyDefault.jpg" },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    websiteUrl: { type: String },
    industryType: { type: String, required: true },
    description: { type: String, required: true },
    products: [productSchema],
    password: { type: String, required: true },
    verifyCode: { type: String },
    verifyCodeExpiry: { type: Date },
    isVerified: { type: Boolean, default: false },
    token: { type: String },
  },
  {
    timestamps: true,
  }
);

// Create the Company model
const Company: Model<ICompany> = mongoose.models.Company || mongoose.model<ICompany>('Company', companySchema);

export default Company;