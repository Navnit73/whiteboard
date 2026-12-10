import { describe, expect, it } from "vitest";
import { safeRedirect } from "@/lib/safe-redirect";

describe("safeRedirect", () => {
  it("keeps same-origin paths with query and hash", () => {
    expect(safeRedirect("/board/abc?page=2#top")).toBe("/board/abc?page=2#top");
  });

  it.each([
    ["missing", null],
    ["empty", ""],
    ["absolute URL", "https://evil.com"],
    ["protocol-relative", "//evil.com"],
    ["backslash trick", "/\\evil.com"],
    ["tab trick", "/\t/evil.com"],
    ["newline trick", "/\n/evil.com"],
    ["javascript URL", "javascript:alert(1)"],
    ["relative path", "dashboard"],
  ])("falls back for %s", (_, input) => {
    expect(safeRedirect(input)).toBe("/dashboard");
  });

  it("uses the given fallback", () => {
    expect(safeRedirect("//evil.com", "/login")).toBe("/login");
  });
});
