import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { routing } from "../../src/i18n/routing";

type Messages = { [key: string]: string | Messages };
const dir = join(__dirname, "../../messages");
const load = (locale: string): Messages => JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8"));

function flatten(obj: Messages, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.set(key, v);
    else for (const [ck, cv] of flatten(v, key)) out.set(ck, cv);
  }
  return out;
}

// ICU argument names, e.g. {count} or {count, plural, ...} -> "count"
const placeholders = (s: string) => [...s.matchAll(/\{\s*(\w+)\s*[,}]/g)].map((m) => m[1]).sort();

describe("translation messages", () => {
  const source = flatten(load(routing.defaultLocale));

  it("has a message file for every locale and no extras", () => {
    const files = readdirSync(dir).map((f) => f.replace(/\.json$/, "")).sort();
    expect(files).toEqual([...routing.locales].sort());
  });

  for (const locale of routing.locales.filter((l) => l !== routing.defaultLocale)) {
    describe(locale, () => {
      const target = flatten(load(locale));

      it("has exactly the same keys as the default locale", () => {
        expect([...target.keys()].sort()).toEqual([...source.keys()].sort());
      });

      it("has no empty messages and keeps every ICU placeholder", () => {
        for (const [key, value] of source) {
          const translated = target.get(key) ?? "";
          expect(translated.trim(), `${locale}:${key} is empty`).not.toBe("");
          expect(placeholders(translated), `${locale}:${key} placeholders`).toEqual(placeholders(value));
        }
      });
    });
  }
});
