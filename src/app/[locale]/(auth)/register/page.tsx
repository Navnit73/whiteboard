import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";
import { googleEnabled } from "@/lib/env";

export async function generateMetadata() {
  const t = await getTranslations("Auth.register");
  return { title: t("title") };
}

export default async function RegisterPage() {
  const t = await getTranslations("Auth.register");
  return (
    <AuthCard title={t("title")} description={t("subtitle")}>
      <RegisterForm googleEnabled={googleEnabled} />
    </AuthCard>
  );
}
