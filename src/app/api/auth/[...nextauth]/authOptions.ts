import { NextAuthOptions } from "next-auth";
import User from "@/schema/User.model";
import dbConnect from "@/lib/connectDB";
import Google from "next-auth/providers/google";
import { ENV } from "@/app/config/config";


const authOptions: NextAuthOptions = {
  providers: [
    Google({
      clientId: ENV.clientId,
      clientSecret: ENV.clientSecret,
      httpOptions:{
        timeout:10000
      }
    }),
  ],
  secret: ENV.nextauthSecret,
  debug:true,
  callbacks: {
  async signIn(params) {
    const { account, profile } = params;
    const googleProfile = profile as {
      email?: string;
      name?: string;
      picture?: string;
      email_verified?: boolean;
    };

    if (account?.provider === "google") {
      try {
        await dbConnect();
        const email = googleProfile.email;
        const name = googleProfile.name;
        const picture = googleProfile.picture;
        const emailVerified = googleProfile.email_verified;

        const user = await User.findOne({ email });
        if (!user) {
          await fetch(`${ENV.nextauthUrl}/api/user`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ name, email, picture, emailVerified }),
          });
        }
      } catch (error) {
        console.log("Something went wrong: ", error);
        process.exit(1);
      }
    }

    return true;
  },
},
};

export { authOptions };
