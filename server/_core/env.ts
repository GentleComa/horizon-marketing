function requireEnvVar(key: string): string {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Required environment variable ${key} is not set`);
  }
  return value ?? "";
}

export const ENV = {
  cookieSecret: requireEnvVar("JWT_SECRET"),
  databaseUrl: requireEnvVar("DATABASE_URL"),
  hcaptchaSecret: requireEnvVar("HCAPTCHA_SECRET_KEY"),
  isProduction: process.env.NODE_ENV === "production",
  adminEmail: process.env.ADMIN_EMAIL ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  siteUrl: process.env.SITE_URL ?? "https://startupanthology.com",
};
