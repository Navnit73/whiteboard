import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import { Suspense } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { DeleteAccountForm } from "@/components/settings/delete-account-form";
import { PasswordForm } from "@/components/settings/password-form";
import { ProfileForm } from "@/components/settings/profile-form";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/server/auth/auth";
import type { Role } from "@/server/auth/rbac";
import { requireUser } from "@/server/auth/session";

export async function generateMetadata() {
  const t = await getTranslations("Settings");
  return { title: t("title") };
}

export default async function SettingsPage() {
  const t = await getTranslations("Settings");
  return (
    <div className="grid max-w-xl gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <SettingsSections />
      </Suspense>
    </div>
  );
}

async function SettingsSections() {
  const { user } = await requireUser();
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const t = await getTranslations("Settings");
  const tRoles = await getTranslations("Roles");

  return (
    <>
      <Section title={t("profile")}>
        <ProfileForm name={user.name} email={user.email} roleLabel={tRoles(user.role as Role)} />
      </Section>
      <Section title={t("preferences")} description={t("preferencesHint")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <LocaleSwitcher persist />
          <ThemeSwitcher />
        </div>
      </Section>
      <Section title={t("password")}>
        {hasPassword ? <PasswordForm /> : <p className="text-sm text-muted-foreground">{t("noPassword")}</p>}
      </Section>
      <Section title={t("deleteTitle")}>
        <DeleteAccountForm hasPassword={hasPassword} />
      </Section>
    </>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
