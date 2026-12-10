import { getTranslations } from "next-intl/server";
import { PenLine } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/server/auth/session";
import type { Role } from "@/server/auth/rbac";

export async function generateMetadata() {
  const t = await getTranslations("Nav");
  return { title: t("dashboard") };
}

export default async function DashboardPage() {
  const t = await getTranslations("Dashboard");
  return (
    <div className="grid gap-8">
      <Suspense fallback={<Skeleton className="h-16 w-80" />}>
        <Welcome />
      </Suspense>
      <Card className="max-w-sm">
        <CardHeader>
          <CardTitle>
            <h2>{t("scratchpadTitle")}</h2>
          </CardTitle>
          <CardDescription>{t("scratchpadBody")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/scratchpad" className={buttonVariants()}>
            <PenLine /> {t("openScratchpad")}
          </Link>
        </CardContent>
      </Card>
    </div>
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
