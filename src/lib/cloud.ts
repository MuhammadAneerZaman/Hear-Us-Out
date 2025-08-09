import {v2 as cloudinary} from "cloudinary";
import { ENV } from "@/app/config/config";

cloudinary.config({ 
    cloud_name: ENV.cloudName, 
    api_key: ENV.cloudKey, 
    api_secret: ENV.cloudSecret
});

export default cloudinary;
