"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useAuthError } from "./use-auth-error";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const authError = useAuthError();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    setPending(true);
    setError(null);
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setPending(false);
    // The same message is shown whether or not the account exists, so emails cannot be enumerated.
    if (error) return setError(authError(error));
    setSentTo(email);
  }

  return (
    <div className="grid gap-4">
      {sentTo ? (
        <FormMessage tone="success">{t("forgot.sent", { email: sentTo })}</FormMessage>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4">
          <FormField label={t("email")} name="email" type="email" autoComplete="email" required />
          <FormMessage tone="error">{error}</FormMessage>
          <Button type="submit" size="lg" disabled={pending}>
            {t("forgot.submit")}
          </Button>
        </form>
      )}
      <Link href="/login" className="text-center text-sm text-primary hover:underline">
        {t("backToLogin")}
      </Link>
    </div>
  );
}
