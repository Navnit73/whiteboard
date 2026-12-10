"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { routing, type AppLocale } from "@/i18n/routing";

// Each language is named in its own language, so these are intentionally not translated.
const LANGUAGE_NAMES: Record<AppLocale, string> = {
  en: "English",
  fr: "Français",
  de: "Deutsch",
  zh: "中文",
};

export function LocaleSwitcher() {
  const t = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onChange(next: string) {
    // NEXT_LOCALE is the cookie the next-intl proxy reads; the server re-validates the value.
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{t("label")}</span>
      <select
        value={locale}
        disabled={pending}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-border bg-background px-2 focus-visible:outline-2 focus-visible:outline-primary"
      >
        {routing.locales.map((l) => (
          <option key={l} value={l} lang={l}>
            {LANGUAGE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
