import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

export type Email = { to: string; subject: string; html: string; text: string };

/** Sends through Resend when RESEND_API_KEY is set, otherwise writes to the local outbox (dev/test only, enforced by env). */
export async function sendEmail(email: Email): Promise<void> {
  if (env.RESEND_API_KEY) return sendWithResend(email, env.RESEND_API_KEY);
  return writeToOutbox(email, env.EMAIL_OUTBOX_DIR ?? ".data/outbox");
}

async function sendWithResend(email: Email, apiKey: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.EMAIL_FROM, ...email }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    logger.error("email.send_failed", { status: res.status, subject: email.subject });
    throw new Error(`Email provider returned ${res.status}`);
  }
}

async function writeToOutbox(email: Email, dir: string) {
  await mkdir(dir, { recursive: true });
  const file = join(dir, `${Date.now()}-${crypto.randomUUID()}.json`);
  await writeFile(file, JSON.stringify({ ...email, sentAt: new Date().toISOString() }, null, 2));
  logger.info("email.outbox", { file, subject: email.subject });
}
