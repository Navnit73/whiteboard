import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import { env, googleEnabled } from "@/lib/env";
import { db, mongo } from "@/server/db";
import { sendEmail } from "@/server/email/send";
import { authEmail } from "@/server/email/templates";
import { DEFAULT_ROLE, SELF_ASSIGNABLE_ROLES } from "./rbac";

export const auth = betterAuth({
  appName: "Whiteboard",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client: mongo }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    sendResetPassword: async ({ user, url }) => sendEmail(await authEmail("resetPassword", user, url)),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => sendEmail(await authEmail("verifyEmail", user, url)),
  },
  socialProviders: googleEnabled
    ? { google: { clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET! } }
    : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: DEFAULT_ROLE,
        input: true,
        // Users may choose teacher or student; admin can only be set directly in the database.
        validator: { input: z.enum(SELF_ASSIGNABLE_ROLES) },
      },
      locale: {
        type: "string",
        required: false,
        defaultValue: routing.defaultLocale,
        input: true,
        validator: { input: z.enum(routing.locales) },
      },
    },
    // shortcut: deletes only auth data; boards, classrooms and files must be removed here once they exist (Phase 3+).
    deleteUser: { enabled: true },
  },
  rateLimit: { enabled: env.NODE_ENV === "production", storage: "database" },
  // Rate limits key on the client IP from X-Forwarded-For; see docs/DEPLOYMENT.md before exposing the app.
  advanced: { ipAddress: { trustedProxies: env.TRUSTED_PROXIES } },
});

export type Session = typeof auth.$Infer.Session;
