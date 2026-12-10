"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useAuthError } from "./use-auth-error";

export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const authError = useAuthError();
  const params = useSearchParams();
  const token = params.get("token");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (!token || params.get("error")) {
    return (
      <div className="grid gap-4">
        <FormMessage tone="error">{t("reset.invalid")}</FormMessage>
        <Link href="/forgot-password" className="text-sm text-primary hover:underline">
          {t("reset.requestNew")}
        </Link>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newPassword = String(new FormData(e.currentTarget).get("password"));
    setPending(true);
    setError(null);
    const { error } = await authClient.resetPassword({ newPassword, token: token! });
    setPending(false);
    if (error) return setError(authError(error));
    setDone(true);
  }

  return (
    <div className="grid gap-4">
      {done ? (
        <FormMessage tone="success">{t("reset.done")}</FormMessage>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4">
          <FormField
            label={t("reset.password")}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            hint={t("register.passwordHint")}
          />
          <FormMessage tone="error">{error}</FormMessage>
          <Button type="submit" size="lg" disabled={pending}>
            {t("reset.submit")}
          </Button>
        </form>
      )}
      <Link href="/login" className="text-center text-sm text-primary hover:underline">
        {t("backToLogin")}
      </Link>
    </div>
  );
}
