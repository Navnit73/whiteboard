import { describe, expect, it } from "vitest";
import fr from "../../messages/fr.json";
import { authEmail } from "@/server/email/templates";

const user = { email: "a@example.com", name: "Ada", locale: "fr" };
const url = "http://localhost:3000/api/auth/verify-email?token=abc&callbackURL=/verify-email";

describe("authEmail", () => {
  it("uses the user's language", async () => {
    const mail = await authEmail("verifyEmail", user, url);
    expect(mail.subject).toBe(fr.Emails.verifyEmail.subject);
    expect(mail.to).toBe(user.email);
    expect(mail.text).toContain(url);
  });

  it("falls back to English for an unknown locale", async () => {
    const mail = await authEmail("resetPassword", { ...user, locale: "xx" }, url);
    expect(mail.subject).toBe("Reset your password");
  });

  it("escapes HTML in user-controlled values", async () => {
    const mail = await authEmail("verifyEmail", { ...user, name: '<script>alert("x")</script>' }, url);
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
    expect(mail.html).toContain("token=abc&amp;callbackURL");
  });
});
