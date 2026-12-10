"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { setLocaleCookie } from "@/lib/locale-cookie";
import { safeRedirect } from "@/lib/safe-redirect";
import { GoogleButton } from "./google-button";
import { useAuthError } from "./use-auth-error";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const t = useTranslations("Auth");
  const authError = useAuthError();
  const router = useRouter();
  const next = safeRedirect(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    const { data, error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      setPending(false);
      setError(error.code === "EMAIL_NOT_VERIFIED" ? t("login.verificationSent") : authError(error));
      return;
    }
    if (data.user.locale) setLocaleCookie(data.user.locale);
    router.replace(next);
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4">
        <FormField label={t("email")} name="email" type="email" autoComplete="email" required />
        <FormField label={t("password")} name="password" type="password" autoComplete="current-password" required />
        <div className="-mt-2 text-right text-sm">
          <Link href="/forgot-password" className="text-primary hover:underline">
            {t("login.forgot")}
          </Link>
        </div>
        <FormMessage tone="error">{error}</FormMessage>
        <Button type="submit" size="lg" disabled={pending}>
          {t("login.submit")}
        </Button>
      </form>
      {googleEnabled && (
        <>
          <p className="text-center text-xs text-muted-foreground">{t("or")}</p>
          <GoogleButton callbackURL={next} />
        </>
      )}
      <p className="text-center text-sm text-muted-foreground">
        {t("login.noAccount")}{" "}
        <Link href="/register" className="text-primary hover:underline">
          {t("login.register")}
        </Link>
      </p>
    </div>
  );
}
