import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { googleEnabled } from "@/lib/env";

export async function generateMetadata() {
  const t = await getTranslations("Auth.login");
  return { title: t("title") };
}

export default async function LoginPage() {
  const t = await getTranslations("Auth.login");
  return (
    <AuthCard title={t("title")} description={t("subtitle")}>
      <Suspense>
        <LoginForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthCard>
  );
}
