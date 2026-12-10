"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { useAuthError } from "@/components/auth/use-auth-error";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function PasswordForm() {
  const t = useTranslations("Settings");
  const tAuth = useTranslations("Auth");
  const authError = useAuthError();
  const [status, setStatus] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setPending(true);
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get("currentPassword")),
      newPassword: String(form.get("newPassword")),
      revokeOtherSessions: true,
    });
    setPending(false);
    if (error) return setStatus({ tone: "error", text: authError(error)! });
    formEl.reset();
    setStatus({ tone: "success", text: t("passwordChanged") });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <FormField label={t("currentPassword")} name="currentPassword" type="password" autoComplete="current-password" required />
      <FormField
        label={t("newPassword")}
        name="newPassword"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        hint={tAuth("register.passwordHint")}
      />
      {status && <FormMessage tone={status.tone}>{status.text}</FormMessage>}
      <Button type="submit" className="justify-self-start" disabled={pending}>
        {t("changePassword")}
      </Button>
    </form>
  );
}
