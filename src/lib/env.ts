import { z } from "zod";

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
    BETTER_AUTH_URL: z.url(),
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    EMAIL_FROM: z.string().min(3).default("Whiteboard <onboarding@resend.dev>"),
    /** Write emails as JSON files here instead of sending them (development and automated tests only). */
    EMAIL_OUTBOX_DIR: z.string().min(1).optional(),
    /**
     * Comma-separated IPs/CIDRs of proxies that append to X-Forwarded-For. Leave unset when the proxy in front
     * of the app overwrites the header with the real client IP (Vercel, most load balancers).
     */
    TRUSTED_PROXIES: z
      .string()
      .optional()
      .transform((v) => v?.split(",").map((s) => s.trim()).filter(Boolean) ?? []),
  })
  .refine((e) => e.NODE_ENV !== "production" || e.RESEND_API_KEY || e.EMAIL_OUTBOX_DIR, {
    message: "RESEND_API_KEY is required in production",
    path: ["RESEND_API_KEY"],
  })
  .refine((e) => Boolean(e.GOOGLE_CLIENT_ID) === Boolean(e.GOOGLE_CLIENT_SECRET), {
    message: "Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or neither",
    path: ["GOOGLE_CLIENT_ID"],
  });

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  // Treat empty values (e.g. `GOOGLE_CLIENT_ID=` copied from .env.example) as unset.
  const result = schema.safeParse(Object.fromEntries(Object.entries(source).filter(([, v]) => v !== "")));
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment variables:\n${issues}`);
  }
  return result.data;
}

export const env = parseEnv(process.env);

export const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
