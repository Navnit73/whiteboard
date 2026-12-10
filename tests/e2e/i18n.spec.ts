import de from "../../messages/de.json";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";
import { expect, randomIp, registerAndVerify, test, uniqueEmail } from "./helpers";

const messages = { en, fr, de, zh };

test("defaults to English with no cookie or language preference", async ({ browser }) => {
  const context = await browser.newContext({ locale: "en-US", extraHTTPHeaders: { "x-forwarded-for": randomIp() } });
  const page = await context.newPage();
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: en.Auth.login.title })).toBeVisible();
  await context.close();
});

test("picks the browser language when no cookie is set", async ({ browser }) => {
  const context = await browser.newContext({ locale: "de-DE", extraHTTPHeaders: { "x-forwarded-for": randomIp() } });
  const page = await context.newPage();
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { name: de.Auth.login.title })).toBeVisible();
  await context.close();
});

for (const locale of ["fr", "de", "zh"] as const) {
  test(`switching to ${locale} translates the UI and persists after reload`, async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(en.LocaleSwitcher.label).selectOption(locale);
    await expect(page.getByRole("heading", { name: messages[locale].Auth.login.title })).toBeVisible();
    await expect(page).toHaveURL("/login"); // no locale prefix in the URL

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByLabel(messages[locale].LocaleSwitcher.label)).toHaveValue(locale);
  });
}

test("a signed-in user's language choice is saved to their account and restored on next login", async ({ page, browser }) => {
  const email = uniqueEmail("lang");
  await registerAndVerify(page, email);
  await page.goto("/dashboard/settings");
  await page.getByLabel(en.LocaleSwitcher.label).selectOption("fr");
  await expect(page.getByRole("heading", { name: fr.Settings.title })).toBeVisible();

  // A fresh browser with English defaults switches to French after login.
  const context = await browser.newContext({ locale: "en-US", extraHTTPHeaders: { "x-forwarded-for": randomIp() } });
  const fresh = await context.newPage();
  await fresh.goto("/login");
  await fresh.getByLabel(en.Auth.email).fill(email);
  await fresh.getByLabel(en.Auth.password).fill("correct-horse-1");
  await fresh.getByRole("button", { name: en.Auth.login.submit }).click();
  await expect(fresh.getByRole("heading", { name: new RegExp(fr.Dashboard.welcome.split("{")[0]) })).toBeVisible();
  await expect(fresh.locator("html")).toHaveAttribute("lang", "fr");
  await context.close();
});
