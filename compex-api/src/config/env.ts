import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default("0.0.0.0"),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  STORAGE_PROVIDER: z.enum(["local", "s3"]).default("local"),
  STORAGE_LOCAL_PATH: z.string().default("./uploads"),
  S3_ENDPOINT: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  // Number of reverse-proxy hops in front of this API whose X-Forwarded-For
  // entries are trusted (0 = trust none; req.ip is the TCP peer). Set only after
  // verifying the real chain with GET /api/v1/admin/settings/client-ip -- a hop
  // count larger than the real chain lets a client spoof its IP.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(3).default(0),
  // `test` is deliberately usable only with NODE_ENV=test. It stores mail in
  // the isolated test database so browser QA can follow a normal email link
  // without exposing verification tokens in application logs.
  // Keep SMTP as a supported production transport while the existing
  // deployment is migrated to Resend. Rejecting it at boot makes a normal
  // deploy take the live service down before Resend is configured.
  EMAIL_PROVIDER: z.enum(["log", "smtp", "resend", "test"]).default("log"),
  // Google Workspace sender confirmed by the owner for website mail.
  EMAIL_FROM: z.string().default("info@compexsolution.com"),
  ENQUIRY_NOTIFICATION_TO: z.string().email().default("sales@compexsolution.com"),
  // The owner confirmed that every valid enquiry must receive an acknowledgement.
  ENQUIRY_ACK_ENABLED: z.enum(["true", "false"]).default("true").transform((value) => value === "true"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  // Resend API key (https://resend.com/api-keys). Required when
  // EMAIL_PROVIDER=resend; never logged.
  RESEND_API_KEY: z.string().optional(),
  // Mouser Search API key (https://www.mouser.com/api-hub/). Optional at
  // boot — only required when an admin actually triggers a Mouser import.
  MOUSER_API_KEY: z.string().optional(),
  // element14 Product Search API. Keep this server-only; the public frontend
  // never receives distributor credentials.
  ELEMENT14_API_KEY: z.string().optional(),
  ELEMENT14_STORE_ID: z.string().default("in.element14.com"),
  // DigiKey Product Information V4 requires OAuth client credentials. The
  // mapper is present, but no authenticated call is attempted without both.
  DIGIKEY_CLIENT_ID: z.string().optional(),
  DIGIKEY_CLIENT_SECRET: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.STORAGE_PROVIDER === "s3") {
    for (const key of ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY", "S3_SECRET_KEY"] as const) {
      if (!value[key]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: `${key} is required when STORAGE_PROVIDER=s3` });
    }
  }
  if (value.EMAIL_PROVIDER === "resend" && !value.RESEND_API_KEY) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["RESEND_API_KEY"], message: "RESEND_API_KEY is required when EMAIL_PROVIDER=resend" });
  }
  if (value.EMAIL_PROVIDER === "smtp") {
    for (const key of ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"] as const) {
      if (!value[key]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: `${key} is required when EMAIL_PROVIDER=smtp` });
    }
  }
  if (value.EMAIL_PROVIDER === "test" && value.NODE_ENV !== "test") {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["EMAIL_PROVIDER"], message: "EMAIL_PROVIDER=test requires NODE_ENV=test" });
  }
  if (value.NODE_ENV === "production" && !["smtp", "resend"].includes(value.EMAIL_PROVIDER)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["EMAIL_PROVIDER"], message: "Production requires SMTP or Resend email delivery" });
  }
  if (value.NODE_ENV === "production" && value.STORAGE_PROVIDER !== "s3") {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["STORAGE_PROVIDER"], message: "Production requires persistent S3-compatible storage" });
  }
  const corsOrigins = value.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean);
  if (corsOrigins.length === 0 || corsOrigins.includes("*")) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["CORS_ORIGIN"], message: "CORS_ORIGIN must contain explicit origins; wildcard is not allowed" });
  }
  for (const origin of corsOrigins) {
    try {
      const parsed = new URL(origin);
      if (parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["CORS_ORIGIN"], message: `CORS origin must be a bare origin: ${origin}` });
      }
      if (value.NODE_ENV === "production" && parsed.protocol !== "https:") {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["CORS_ORIGIN"], message: "Production CORS origins must use HTTPS" });
      }
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["CORS_ORIGIN"], message: `Invalid CORS origin: ${origin}` });
    }
  }
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
