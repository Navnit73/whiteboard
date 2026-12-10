import { createTranslator, hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { Email } from "./send";

export type AuthEmailKind = "verifyEmail" | "resetPassword";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Builds a translated auth email for the user's saved locale (falls back to the default locale). */
export async function authEmail(
  kind: AuthEmailKind,
  user: { email: string; name: string; locale?: string | null },
  url: string,
): Promise<Email> {
  const locale = hasLocale(routing.locales, user.locale) ? user.locale : routing.defaultLocale;
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  const t = createTranslator({ locale, messages, namespace: `Emails.${kind}` });
  const tCommon = createTranslator({ locale, messages, namespace: "Emails" });

  const greeting = tCommon("greeting", { name: user.name });
  const lines = [greeting, t("body"), t("expires")];
  const text = `${lines.join("\n\n")}\n\n${t("action")}: ${url}\n\n${tCommon("ignore")}`;
  const html = `<!doctype html><html lang="${locale}"><body style="font-family:system-ui,sans-serif;color:#18181b;line-height:1.5">
${lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("\n")}
<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">${escapeHtml(t("action"))}</a></p>
<p style="color:#71717a;font-size:13px">${escapeHtml(tCommon("ignore"))}</p>
</body></html>`;

  return { to: user.email, subject: t("subject"), html, text };
}
