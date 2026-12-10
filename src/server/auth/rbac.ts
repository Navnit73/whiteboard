export const ROLES = ["admin", "teacher", "student"] as const;
export type Role = (typeof ROLES)[number];

/** Roles a user may pick for themselves. `admin` is only ever granted directly in the database. */
export const SELF_ASSIGNABLE_ROLES = ["teacher", "student"] as const satisfies readonly Role[];
export const DEFAULT_ROLE: Role = "teacher";

/** Admins pass every role check; everyone else must hold one of the allowed roles. */
export function hasRole(user: { role?: string | null }, allowed: readonly Role[]): boolean {
  return user.role === "admin" || allowed.some((r) => r === user.role);
}
