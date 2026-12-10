"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

const THEMES = ["system", "light", "dark"] as const;
type Theme = (typeof THEMES)[number];

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const read = (): Theme => {
  const v = localStorage.getItem("theme");
  return THEMES.find((t) => t === v) ?? "system";
};

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const theme = useSyncExternalStore(subscribe, read, () => "system" as const);

  function change(next: Theme) {
    localStorage.setItem("theme", next);
    const dark = next === "dark" || (next === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    window.dispatchEvent(new StorageEvent("storage")); // same-tab listeners
  }

  return (
    <div className="grid gap-1.5">
      <Label htmlFor="theme">{t("label")}</Label>
      <NativeSelect id="theme" value={theme} onChange={(e) => change(e.target.value as Theme)}>
        {THEMES.map((v) => (
          <NativeSelectOption key={v} value={v}>
            {t(v)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}
