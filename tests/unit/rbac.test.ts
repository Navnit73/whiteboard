import { describe, expect, it } from "vitest";
import { hasRole, SELF_ASSIGNABLE_ROLES } from "@/server/auth/rbac";

describe("hasRole", () => {
  it("allows a user whose role is in the allowed list", () => {
    expect(hasRole({ role: "teacher" }, ["teacher"])).toBe(true);
  });

  it("rejects a user whose role is not in the allowed list", () => {
    expect(hasRole({ role: "student" }, ["teacher"])).toBe(false);
  });

  it("always allows admins", () => {
    expect(hasRole({ role: "admin" }, ["student"])).toBe(true);
  });

  it("rejects missing, null and unknown roles", () => {
    expect(hasRole({}, ["teacher", "student"])).toBe(false);
    expect(hasRole({ role: null }, ["teacher"])).toBe(false);
    expect(hasRole({ role: "superuser" }, ["teacher"])).toBe(false);
  });
});

it("never lets users assign themselves admin", () => {
  expect(SELF_ASSIGNABLE_ROLES).not.toContain("admin");
});
