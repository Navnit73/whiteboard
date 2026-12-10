import { afterAll, describe, expect, it } from "vitest";
import de from "../../messages/de.json";
import { auth } from "@/server/auth/auth";
import { mongo } from "@/server/db";
import { lastEmailTo } from "./outbox";

let n = 0;
const uniqueEmail = () => `user${Date.now()}-${n++}@example.com`;
const PASSWORD = "correct-horse-1";

async function signUp(overrides: Record<string, unknown> = {}) {
  const email = uniqueEmail();
  await auth.api.signUpEmail({
    body: { name: "Test User", email, password: PASSWORD, callbackURL: "/verify-email", ...overrides },
  });
  return email;
}

async function verify(email: string) {
  const { url } = await lastEmailTo(email);
  const token = new URL(url).searchParams.get("token")!;
  await auth.api.verifyEmail({ query: { token } });
}

async function signInCookie(email: string, password = PASSWORD) {
  const res = await auth.api.signInEmail({ body: { email, password }, asResponse: true });
  if (!res.ok) throw Object.assign(new Error(`sign-in failed: ${res.status}`), { status: res.status, body: await res.json() });
  return res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
}

afterAll(async () => {
  await mongo.close();
});

describe("registration", () => {
  it("creates a user with the chosen role and language and sends a translated verification email", async () => {
    const email = await signUp({ role: "student", locale: "de" });
    const user = await mongo.db().collection("user").findOne({ email });
    expect(user).toMatchObject({ role: "student", locale: "de", emailVerified: false });

    const mail = await lastEmailTo(email);
    expect(mail.subject).toBe(de.Emails.verifyEmail.subject);
    expect(mail.url).toContain("/api/auth/verify-email?token=");
  });

  it("defaults to the teacher role and English", async () => {
    const email = await signUp();
    expect(await mongo.db().collection("user").findOne({ email })).toMatchObject({ role: "teacher", locale: "en" });
  });

  it("refuses to let a user register as admin", async () => {
    await expect(signUp({ role: "admin" })).rejects.toMatchObject({ statusCode: 400 });
  });

  it("refuses an unsupported language", async () => {
    await expect(signUp({ locale: "xx" })).rejects.toMatchObject({ statusCode: 400 });
  });

  it("refuses a password shorter than 8 characters", async () => {
    await expect(signUp({ password: "short" })).rejects.toMatchObject({ body: { code: "PASSWORD_TOO_SHORT" } });
  });

  it("stores a hash, never the plain password", async () => {
    const email = await signUp();
    const user = await mongo.db().collection("user").findOne({ email });
    const account = await mongo.db().collection("account").findOne({ userId: user!._id, providerId: "credential" });
    expect(account?.password).toBeTruthy();
    expect(account?.password).not.toContain(PASSWORD);
  });
});

describe("login", () => {
  it("blocks login until the email is verified", async () => {
    const email = await signUp();
    await expect(auth.api.signInEmail({ body: { email, password: PASSWORD } })).rejects.toMatchObject({
      body: { code: "EMAIL_NOT_VERIFIED" },
    });
  });

  it("logs in after verification and exposes role and locale on the session", async () => {
    const email = await signUp({ role: "student", locale: "fr" });
    await verify(email);
    const cookie = await signInCookie(email);
    const session = await auth.api.getSession({ headers: new Headers({ cookie }) });
    expect(session?.user).toMatchObject({ email, role: "student", locale: "fr", emailVerified: true });
  });

  it("rejects a wrong password", async () => {
    const email = await signUp();
    await verify(email);
    await expect(signInCookie(email, "wrong-password")).rejects.toMatchObject({ status: 401 });
  });

  it("rejects a tampered verification token", async () => {
    await expect(auth.api.verifyEmail({ query: { token: "not-a-real-token" } })).rejects.toMatchObject({
      statusCode: 401,
    });
  });
});

describe("profile", () => {
  it("cannot be used to promote yourself to admin", async () => {
    const email = await signUp();
    await verify(email);
    const cookie = await signInCookie(email);
    await expect(
      auth.api.updateUser({ body: { role: "admin" }, headers: new Headers({ cookie }) }),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(await mongo.db().collection("user").findOne({ email })).toMatchObject({ role: "teacher" });
  });

  it("saves a new language", async () => {
    const email = await signUp();
    await verify(email);
    const cookie = await signInCookie(email);
    await auth.api.updateUser({ body: { locale: "zh" }, headers: new Headers({ cookie }) });
    expect(await mongo.db().collection("user").findOne({ email })).toMatchObject({ locale: "zh" });
  });
});

describe("password reset", () => {
  it("resets with a single-use token and signs out existing sessions", async () => {
    const email = await signUp({ locale: "de" });
    await verify(email);
    const oldCookie = await signInCookie(email);

    await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" } });
    const mail = await lastEmailTo(email);
    expect(mail.subject).toBe(de.Emails.resetPassword.subject);
    const token = new URL(mail.url).pathname.split("/").pop()!;

    await auth.api.resetPassword({ body: { token, newPassword: "a-new-password-2" } });

    await expect(signInCookie(email)).rejects.toMatchObject({ status: 401 });
    await expect(signInCookie(email, "a-new-password-2")).resolves.toBeTruthy();
    expect(await auth.api.getSession({ headers: new Headers({ cookie: oldCookie }) })).toBeNull();
    await expect(auth.api.resetPassword({ body: { token, newPassword: "another-pass-3" } })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it("does not reveal whether an email is registered", async () => {
    const res = await auth.api.requestPasswordReset({
      body: { email: "nobody-here@example.com", redirectTo: "/reset-password" },
    });
    expect(res).toMatchObject({ status: true });
  });
});

describe("account deletion", () => {
  it("deletes the user, their accounts and sessions after password confirmation", async () => {
    const email = await signUp();
    await verify(email);
    const cookie = await signInCookie(email);
    const { _id } = (await mongo.db().collection("user").findOne({ email }))!;

    await expect(
      auth.api.deleteUser({ body: { password: "wrong-password" }, headers: new Headers({ cookie }) }),
    ).rejects.toBeTruthy();
    await auth.api.deleteUser({ body: { password: PASSWORD }, headers: new Headers({ cookie }) });

    expect(await mongo.db().collection("user").findOne({ _id })).toBeNull();
    expect(await mongo.db().collection("account").countDocuments({ userId: _id })).toBe(0);
    expect(await mongo.db().collection("session").countDocuments({ userId: _id })).toBe(0);
  });
});
