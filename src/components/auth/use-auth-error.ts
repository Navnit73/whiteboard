"use client";

import { useTranslations } from "next-intl";

const KNOWN = [
  "INVALID_EMAIL_OR_PASSWORD",
  "EMAIL_NOT_VERIFIED",
  "USER_ALREADY_EXISTS",
  "PASSWORD_TOO_SHORT",
  "PASSWORD_TOO_LONG",
  "INVALID_PASSWORD",
  "INVALID_TOKEN",
  "TOKEN_EXPIRED",
  "INVALID_EMAIL",
  "SESSION_NOT_FRESH",
] as const;

const ALIASES: Record<string, (typeof KNOWN)[number]> = {
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "USER_ALREADY_EXISTS",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "INVALID_PASSWORD",
};

/** Maps a Better Auth client error to a translated message. */
export function useAuthError() {
  const t = useTranslations("AuthErrors");
  return (error: { code?: string; status?: number } | null | undefined): string | null => {
    if (!error) return null;
    if (error.status === 429) return t("TOO_MANY_REQUESTS");
    const code = KNOWN.find((k) => k === error.code) ?? (error.code ? ALIASES[error.code] : undefined);
    return t(code ?? "UNKNOWN");
  };
}
