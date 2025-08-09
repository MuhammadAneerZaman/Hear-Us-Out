import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/connectDB";

import User from "@/schema/User.model";

import sendMail from "@/lib/nodemailer";

export async function POST(request: NextRequest) {
  // accept request from /api/auth/callback
  try {
    const { name, email, picture, emailVerified } = await request.json();

    if (emailVerified === true) {
      await connectDB();

      try {
        await User.create({
          Name: name,
          email: email,
          profilePicture: picture,
          isVerified: emailVerified,
        });

        const body = `
        <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Hear Us Out!</title>
      <style>
          body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f4f4f4;
          }
          .container {
              width: 100%;
              max-width: 600px;
              margin: auto;
              background: white;
              padding: 20px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          h1 {
              color: #333;
          }
          p {
              color: #555;
              line-height: 1.6;
          }
          @media (max-width: 600px) {
              .container {
                  padding: 15px;
              }
          }
      </style>
  </head>
  <body>
      <div class="container">
          <h1>Welcome to Hear Us Out!</h1>
          <p>Dear ${name},</p>
          <p>Thank you for registering with us! We're excited to have you on board. You can now explore our features in our feedback management system.</p>
          <p>If you have any questions or need assistance, feel free to reach out to our support team.</p>
          <p>Best regards,<br>The Hear Us Out Team</p>
      </div>
  </body>
  </html>
        `;
        await sendMail(email, "Welcome To You!", body);

        return NextResponse.json(
          { message: "User Registered", success: true },

          { status: 200 }
        );
      } catch (error) {
        console.log("Error: ", error);

        return NextResponse.json(
          { message: "Something went wrong" },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { message: "Verify your google Email before joining Hear Us Out!" },
      { status: 201 }
    );
  } catch (error) {
    console.log("Error: ", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 400 }
    );
  }
}

//   await connectDB();

//   try {
//     const verifyCode = generateVerificationCode();
//     const verifyCodeExpiry = new Date(Date.now() + 3600000);
//     const formData = await request.formData();
//     const fullName = formData.get("fullName") as string | null;
//     const email = formData.get("email") as string | null;
//     const password = formData.get("password") as string | null;

//     const profilePicture = formData.get("profilePicture");

//     if (profilePicture && profilePicture instanceof File) {
//       // Validate file
//       if (profilePicture.size > MAX_FILE_SIZE) {
//         return NextResponse.json(
//           { message: "File size exceeds the limit of 5 MB." },
//           { status: 400 }
//         );
//       }

//       if (profilePicture && !ALLOWED_FILE_TYPES.includes(profilePicture.type)) {
//         return NextResponse.json(
//           {
//             message: "Invalid file type. Only JPEG, PNG, and GIF are allowed.",
//           },
//           { status: 400 }
//         );
//       }
//     }

//     // Generate a unique username
//     let usernameBase;

//     if (fullName) {
//       usernameBase = fullName.replace(/\s+/g, "").toLowerCase();
//     }
//     let username = usernameBase;
//     let count = 1;
//     let userExists;

//     // Check for existing username
//     do {
//       userExists = await User.findOne({ username });
//       if (userExists) {
//         username = `${usernameBase}${count}`;
//         count++;
//       }
//     } while (userExists);

//     let localFilePath;

//     // Save the file locally
//     let profilePictureUrl;
//     if (profilePicture && profilePicture instanceof File) {
//       localFilePath = path.join(
//         process.cwd(),
//         "public",
//         "uploads",
//         profilePicture.name
//       );
//       const fileBuffer = await profilePicture.arrayBuffer();
//       // console.log("File Buffer ::: ", fileBuffer);
//       fs.writeFileSync(localFilePath, Buffer.from(fileBuffer));
//       // Upload to Cloudinary
//       const result = await cloudinary.uploader.upload(localFilePath);
//       // console.log("Result ::: ", result);

//       profilePictureUrl = result.secure_url;

//       // Delete the local file after uploading
//       fs.unlinkSync(localFilePath);
//     }

//     // const fileStream = fs.createWriteStream(localFilePath);
//     // fileStream.write(await profilePicture.arrayBuffer());
//     // fileStream.end();

//     // // Upload to Cloudinary
//     // const result = await cloudinary.uploader.upload(localFilePath);
//     // const profilePictureUrl = result.secure_url;

//     // Create a new user

//     const UserTemplate = `
//     <!DOCTYPE html>
// <html lang="en">
// <head>
//     <meta charset="UTF-8">
//     <meta name="viewport" content="width=device-width, initial-scale=1.0">
//     <title>Email Verification</title>
//     <style>
//         body {
//             font-family: 'Arial', sans-serif;
//             background-color: #f7f9fc;
//             margin: 0;
//             padding: 0;
//         }
//         .container {
//             max-width: 600px;
//             margin: auto;
//             background: #ffffff;
//             padding: 30px;
//             border-radius: 10px;
//             box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
//             font-size: 16px;
//         }
//         h1 {
//             color: #333;
//             font-size: 24px;
//             margin-bottom: 10px;
//         }
//         p {
//             color: #555;
//             line-height: 1.6;
//         }
//         .code {
//             display: inline-block;
//             font-size: 30px;
//             font-weight: bold;
//             color: #007bff;
//             border: 2px solid #007bff;
//             padding: 10px 15px;
//             border-radius: 5px;
//             background-color: #e7f1ff;
//             margin: 20px 0;
//         }
//         .footer {
//             margin-top: 30px;
//             font-size: 14px;
//             color: #aaa;
//             text-align: center;
//         }
//     </style>
// </head>
// <body>
//     <div class="container">
//         <h1>Welcome, ${fullName}!</h1>
//         <p>Thank you for registering with us. To complete your registration, please verify your email address by entering the following verification code:</p>
//         <p class="code">${verifyCode}</p>
//         <p>This code will expire in one hour. If you did not request this email, please ignore it.</p>
//         <div class="footer">
//             <p>Best regards,<br><b>Hear Us Out!</b></p>
//         </div>
//     </div>
// </body>
// </html>
//     `;

//     const newUser = new User({
//       fullName,
//       email,
//       password, // Ensure to hash this before saving in production
//       username,
//       profilePicture: profilePictureUrl,
//       verifyCode,
//       verifyCodeExpiry,
//     });
//     if (email) {
//       await sendMail(email, "Verify Your Email", UserTemplate);
//     }

//     await newUser.save();

// Delete the local file after uploading
// fs.unlink(localFilePath, (err) => {
//   if (err) console.error("Failed to delete local file:", err);
// });
