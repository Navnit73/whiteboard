"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useId, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { routing, type AppLocale } from "@/i18n/routing";
import { authClient } from "@/lib/auth-client";
import { setLocaleCookie } from "@/lib/locale-cookie";

// Each language is named in its own language, so these are intentionally not translated.
const LANGUAGE_NAMES: Record<AppLocale, string> = {
  en: "English",
  fr: "Français",
  de: "Deutsch",
  zh: "中文",
};

/** `persist` also saves the choice to the signed-in user's profile (used for emails and future sign-ins). */
export function LocaleSwitcher({ persist = false }: { persist?: boolean }) {
  const t = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  const router = useRouter();
  const id = useId();
  const [pending, startTransition] = useTransition();

  function onChange(next: AppLocale) {
    setLocaleCookie(next);
    startTransition(async () => {
      if (persist) await authClient.updateUser({ locale: next });
      router.refresh();
    });
  }

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{t("label")}</Label>
      <NativeSelect id={id} value={locale} disabled={pending} onChange={(e) => onChange(e.target.value as AppLocale)}>
        {routing.locales.map((l) => (
          <NativeSelectOption key={l} value={l} lang={l}>
            {LANGUAGE_NAMES[l]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}
