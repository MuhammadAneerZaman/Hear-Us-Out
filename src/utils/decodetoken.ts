// utils/decodeToken.ts
import jwt from "jsonwebtoken";
import { ENV } from "@/app/config/config";

export const decodeToken = (token: string) => {
  try {
    const decoded = jwt.verify(token, ENV.jwtSecret ) as { id: string; email: string };
    return decoded;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
};