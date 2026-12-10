import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "de", "zh"],
  defaultLocale: "en",
  // The app needs no SEO, so the locale comes from the NEXT_LOCALE cookie / Accept-Language, not the URL.
  localePrefix: "never",
});

export type AppLocale = (typeof routing.locales)[number];
