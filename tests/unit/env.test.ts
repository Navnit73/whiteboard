import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const base = {
  MONGODB_URI: "mongodb://localhost/x",
  BETTER_AUTH_SECRET: "x".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
};

describe("parseEnv", () => {
  it("accepts a minimal development config", () => {
    expect(parseEnv({ ...base, NODE_ENV: "development" }).EMAIL_FROM).toContain("@");
  });

  it("requires RESEND_API_KEY in production", () => {
    expect(() => parseEnv({ ...base, NODE_ENV: "production" })).toThrow(/RESEND_API_KEY/);
    expect(() => parseEnv({ ...base, NODE_ENV: "production", RESEND_API_KEY: "re_x" })).not.toThrow();
  });

  it("rejects a short auth secret", () => {
    expect(() => parseEnv({ ...base, BETTER_AUTH_SECRET: "short" })).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("requires both Google credentials or neither", () => {
    expect(() => parseEnv({ ...base, GOOGLE_CLIENT_ID: "id" })).toThrow(/GOOGLE_CLIENT_ID/);
    expect(() => parseEnv({ ...base, GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "s" })).not.toThrow();
  });

  it("treats empty values as unset", () => {
    expect(() => parseEnv({ ...base, GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "" })).not.toThrow();
  });
});
