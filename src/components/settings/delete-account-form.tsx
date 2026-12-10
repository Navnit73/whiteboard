"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useAuthError } from "@/components/auth/use-auth-error";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const t = useTranslations("Settings");
  const authError = useAuthError();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    // Without a password (Google-only accounts) Better Auth requires a recently created session instead.
    const { error } = await authClient.deleteUser(hasPassword ? { password: String(form.get("password")) } : {});
    if (error) {
      setPending(false);
      return setError(authError(error));
    }
    router.replace("/login");
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <p className="text-sm text-muted-foreground">{t("deleteBody")}</p>
      {hasPassword && (
        <FormField label={t("deleteConfirmPassword")} name="password" id="delete-password" type="password" autoComplete="current-password" required />
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" required className="accent-destructive" />
        {t("deleteConfirmCheck")}
      </label>
      <FormMessage tone="error">{error}</FormMessage>
      <Button type="submit" variant="destructive" className="justify-self-start" disabled={pending}>
        {t("deleteButton")}
      </Button>
    </form>
  );
}
