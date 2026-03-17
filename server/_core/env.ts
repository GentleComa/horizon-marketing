export const ENV = {
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  isProduction: process.env.NODE_ENV === "production",
  adminEmail: process.env.ADMIN_EMAIL ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  siteUrl: process.env.SITE_URL ?? "https://startupanthology.com",
};
