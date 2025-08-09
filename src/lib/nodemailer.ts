import nodemailer from "nodemailer";
import { ENV } from "@/app/config/config";

const transporter = nodemailer.createTransport({
  host: ENV.mailerHost,
  port: ENV.mailerPort,
  secure: false, // true for port 465, false for other ports
  auth: {
    user: ENV.mailerLogin,
    pass: ENV.mailerPassword,
  },
});


const sendMail = async (email:string, subject:string, body:string) => {
  try {
    const send = await transporter.sendMail({
      from: "aneerzmanfyp@gmail.com", 
      to: email, 
      subject: subject, 
      html: body, 
    });
    console.log("Mail sent successfully to", email);
    console.log("Send ::: ",send);
    
    
  } catch (error) {
    console.log("Error sending mail", error);
    process.exit(1);
  }
};
export default sendMail;
