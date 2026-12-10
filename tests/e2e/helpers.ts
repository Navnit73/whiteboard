import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test as base, expect, type Page } from "@playwright/test";
import en from "../../messages/en.json";

const OUTBOX = ".data/e2e-outbox"; // set by scripts/e2e-server.mjs

/**
 * Each test gets its own client IP, so the production rate limiter (per IP) does not leak between tests.
 * scripts/e2e-server.mjs serves the app directly, so the header reaches Better Auth unchanged.
 */
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.setExtraHTTPHeaders({ "x-forwarded-for": randomIp() });
    await provide(context);
  },
});
export { expect };

export const randomIp = () => `10.${rand255()}.${rand255()}.${rand255()}`;
const rand255 = () => Math.floor(Math.random() * 255);

export const PASSWORD = "correct-horse-1";
export const uniqueEmail = (tag: string) => `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;

/** The link from the newest email sent to `to`. */
export async function linkFromEmail(to: string, timeoutMs = 10_000): Promise<string> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const files = (await readdir(OUTBOX).catch(() => [])).sort().reverse();
    for (const f of files) {
      const mail = JSON.parse(await readFile(join(OUTBOX, f), "utf8")) as { to: string; text: string };
      const url = mail.to === to ? mail.text.match(/https?:\/\/\S+/)?.[0] : undefined;
      if (url) return url;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`No email to ${to}`);
}

export async function register(page: Page, email: string, opts: { name?: string; role?: "Teacher" | "Student" } = {}) {
  await page.goto("/register");
  await page.getByLabel(en.Auth.register.name).fill(opts.name ?? "Test Teacher");
  await page.getByLabel(en.Auth.email).fill(email);
  await page.getByLabel(en.Auth.password).fill(PASSWORD);
  if (opts.role) await page.getByLabel(opts.role).check();
  await page.getByRole("button", { name: en.Auth.register.submit }).click();
  await expect(page.getByText(en.Auth.register.checkInboxTitle)).toBeVisible();
}

/** Registers, verifies via the emailed link and lands signed in on the dashboard. */
export async function registerAndVerify(page: Page, email: string, opts: Parameters<typeof register>[2] = {}) {
  await register(page, email, opts);
  await page.goto(await linkFromEmail(email));
  await expect(page.getByText(en.Auth.verify.successTitle)).toBeVisible();
  await page.getByRole("link", { name: en.Auth.verify.continue }).click();
  await expect(page).toHaveURL("/dashboard");
}

/** Fills the login form; pass `navigate: false` to stay on the current URL (e.g. to keep ?next=). */
export async function login(page: Page, email: string, password = PASSWORD, { navigate = true } = {}) {
  if (navigate) await page.goto("/login");
  await page.getByLabel(en.Auth.email).fill(email);
  await page.getByLabel(en.Auth.password).fill(password);
  await page.getByRole("button", { name: en.Auth.login.submit }).click();
}
