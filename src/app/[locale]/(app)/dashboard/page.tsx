import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/server/auth/session";
import type { Role } from "@/server/auth/rbac";

export async function generateMetadata() {
  const t = await getTranslations("Nav");
  return { title: t("dashboard") };
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-16 w-80" />}>
      <Welcome />
    </Suspense>
  );
}

async function Welcome() {
  const { user } = await requireUser();
  const t = await getTranslations("Dashboard");
  const tRoles = await getTranslations("Roles");
  return (
    <div className="grid gap-1">
      <h1 className="text-2xl font-semibold tracking-tight">{t("welcome", { name: user.name })}</h1>
      <p className="text-sm text-muted-foreground">
        {t("signedInAs", { email: user.email, role: tRoles(user.role as Role) })}
      </p>
    </div>
  );
}
