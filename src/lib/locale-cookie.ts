/** Sets the cookie the next-intl proxy reads to pick the UI language. The server re-validates the value. */
export function setLocaleCookie(locale: string) {
  document.cookie = `NEXT_LOCALE=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
}
