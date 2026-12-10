import en from "../../messages/en.json";
import { PASSWORD, expect, linkFromEmail, test, login, register, registerAndVerify, uniqueEmail } from "./helpers";

test("/ sends signed-out users to login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("protected pages redirect to login and come back after signing in", async ({ page }) => {
  const email = uniqueEmail("next");
  await registerAndVerify(page, email);
  await page.context().clearCookies();

  await page.goto("/dashboard/settings");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fsettings/);
  await login(page, email, PASSWORD, { navigate: false });
  await expect(page).toHaveURL("/dashboard/settings");
});

test("register as a student, verify email, see the dashboard, sign out", async ({ page }) => {
  const email = uniqueEmail("student");
  await registerAndVerify(page, email, { name: "Ada Student", role: "Student" });
  await expect(page.getByRole("heading", { name: "Welcome, Ada Student" })).toBeVisible();
  await expect(page.getByText(`${email} · ${en.Roles.student}`)).toBeVisible();

  await page.getByRole("button", { name: en.Nav.signOut }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test("login is refused until the email is verified, with a new link sent", async ({ page }) => {
  const email = uniqueEmail("unverified");
  await register(page, email);
  await login(page, email);
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(en.Auth.login.verificationSent);
  await expect(page).toHaveURL("/login");
});

test("wrong password shows an error", async ({ page }) => {
  const email = uniqueEmail("wrongpw");
  await registerAndVerify(page, email);
  await page.context().clearCookies();
  await login(page, email, "not-the-password");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(en.AuthErrors.INVALID_EMAIL_OR_PASSWORD);
});

test("an invalid verification link shows an error", async ({ page }) => {
  await page.goto("/api/auth/verify-email?token=bogus&callbackURL=/verify-email");
  await expect(page.getByText(en.Auth.verify.errorTitle)).toBeVisible();
});

test("forgot and reset password", async ({ page }) => {
  const email = uniqueEmail("reset");
  await registerAndVerify(page, email);
  await page.context().clearCookies();

  await page.goto("/login");
  await page.getByRole("link", { name: en.Auth.login.forgot }).click();
  await expect(page.getByRole("heading", { name: en.Auth.forgot.title })).toBeVisible();
  await page.getByLabel(en.Auth.email).fill(email);
  await page.getByRole("button", { name: en.Auth.forgot.submit }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText(email);

  await page.goto(await linkFromEmail(email));
  await expect(page).toHaveURL(/\/reset-password\?token=/);
  await page.getByLabel(en.Auth.reset.password).fill("brand-new-pass-2");
  await page.getByRole("button", { name: en.Auth.reset.submit }).click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(en.Auth.reset.done);

  await login(page, email, PASSWORD);
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await login(page, email, "brand-new-pass-2");
  await expect(page).toHaveURL("/dashboard");
});

test("a reset page without a valid token explains the problem", async ({ page }) => {
  await page.goto("/reset-password");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(en.Auth.reset.invalid);
});

test("settings: rename, change password, delete account", async ({ page }) => {
  const email = uniqueEmail("settings");
  await registerAndVerify(page, email);
  await page.getByRole("link", { name: en.Nav.settings }).click();

  await page.getByLabel(en.Settings.name).fill("Renamed User");
  await page.getByRole("button", { name: en.Common.save }).click();
  await expect(page.getByRole("status").filter({ hasText: en.Common.saved })).toBeVisible();

  await page.getByLabel(en.Settings.currentPassword).fill(PASSWORD);
  await page.getByLabel(en.Settings.newPassword).fill("second-pass-3");
  await page.getByRole("button", { name: en.Settings.changePassword }).click();
  await expect(page.getByText(en.Settings.passwordChanged)).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Welcome, Renamed User" })).toBeVisible();

  await page.goto("/dashboard/settings");
  await page.getByLabel(en.Settings.deleteConfirmPassword).fill("second-pass-3");
  await page.getByLabel(en.Settings.deleteConfirmCheck).check();
  await page.getByRole("button", { name: en.Settings.deleteButton }).click();
  await expect(page).toHaveURL("/login");

  await login(page, email, "second-pass-3");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(en.AuthErrors.INVALID_EMAIL_OR_PASSWORD);
});

test("theme choice applies immediately and survives a reload", async ({ page }) => {
  await registerAndVerify(page, uniqueEmail("theme"));
  await page.goto("/dashboard/settings");
  await page.getByLabel(en.Theme.label).selectOption("dark");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("repeated failed logins from one IP are rate limited", async ({ page }) => {
  const email = uniqueEmail("ratelimit");
  for (let i = 0; i < 5; i++) await login(page, email, "wrong-password");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(en.AuthErrors.TOO_MANY_REQUESTS);
});
