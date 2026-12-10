import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { hasRole, type Role } from "./rbac";

/** The current session, or null. Reads request headers, so callers must render inside <Suspense>. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** 404s (rather than 403) so protected areas are not discoverable. */
export async function requireRole(...roles: Role[]) {
  const session = await requireUser();
  if (!hasRole(session.user, roles)) notFound();
  return session;
}
