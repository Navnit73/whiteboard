import type { TextElement } from "../../model/elements";

const cache = new Map<string, string>();

/** Canvas text cannot use CSS variables, so resolve the next/font family names once at runtime. */
export function canvasFont(key: TextElement["fontFamily"]): string {
  const hit = cache.get(key);
  if (hit) return hit;
  const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const cjk = css("--font-cjk");
  const family =
    key === "serif"
      ? "Georgia, 'Times New Roman', serif"
      : `${css(key === "mono" ? "--font-geist-mono" : "--font-geist-sans") || (key === "mono" ? "monospace" : "sans-serif")}${cjk ? `, ${cjk}` : ""}`;
  cache.set(key, family);
  return family;
}
