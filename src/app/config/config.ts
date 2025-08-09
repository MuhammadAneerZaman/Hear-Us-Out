const ENV = {
  databaseUrl: String(process.env.DATABASE_URL),
  cloudName: String(process.env.CLOUD_NAME),
  cloudKey: String(process.env.CLOUD_KEY),
  cloudSecret: String(process.env.CLOUD_SECRET),
  cloudUrl: String(process.env.CLOUDINARY_URL),
  mailerHost: String(process.env.MAILER_HOST),
  mailerPort: Number(process.env.MAILER_PORT),
  mailerLogin: String(process.env.MAILER_LOGIN),
  mailerPassword: String(process.env.MAILER_PASSWORD),
  ownerEmail: String(process.env.OWNER_EMAIL),
  authSecret: String(process.env.AUTH_SECRET),
  authUrl:String(process.env.AUTH_URL),
  clientId:String(process.env.CLIENT_ID),
  clientSecret:String(process.env.CLIENT_SECRET),
  nextauthUrl:String(process.env.NEXTAUTH_URL),
  nextauthSecret:String(process.env.NEXTAUTH_SECRET),
  registerUserUrl:String(process.env.REGISTER_USER_URL),
  jwtSecret:String(process.env.JWT_SECRET),
  hostUrl:String(process.env.NEXT_PUBLIC_HOST_URL)

};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png"];


export { ENV, MAX_FILE_SIZE, ALLOWED_FILE_TYPES };
