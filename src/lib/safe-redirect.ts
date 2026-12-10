const BASE = "http://local.invalid";

/** Returns `target` only if it resolves to a same-origin path; otherwise `fallback`. Prevents open redirects via ?next=. */
export function safeRedirect(target: string | null | undefined, fallback = "/dashboard"): string {
  if (!target || !target.startsWith("/")) return fallback;
  try {
    // Parse like a browser would: this catches "//evil.com", "/\evil.com" and tab/newline tricks.
    const url = new URL(target, BASE);
    if (url.origin !== BASE) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
