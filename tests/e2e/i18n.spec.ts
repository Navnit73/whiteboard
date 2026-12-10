import { expect, test } from "@playwright/test";
import de from "../../messages/de.json";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";

const messages = { en, fr, de, zh };

test("defaults to English with no cookie or language preference", async ({ browser }) => {
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText(en.Home.tagline)).toBeVisible();
  await context.close();
});

test("picks the browser language when no cookie is set", async ({ browser }) => {
  const context = await browser.newContext({ locale: "de-DE" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByText(de.Home.tagline)).toBeVisible();
  await context.close();
});

for (const locale of ["fr", "de", "zh"] as const) {
  test(`switching to ${locale} translates the UI and persists after reload`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("combobox").selectOption(locale);
    await expect(page.getByText(messages[locale].Home.tagline)).toBeVisible();
    await expect(page).toHaveURL("/"); // no locale prefix in the URL

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByText(messages[locale].Home.tagline)).toBeVisible();
    await expect(page.getByRole("combobox")).toHaveValue(locale);
  });
}
