"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { SELF_ASSIGNABLE_ROLES } from "@/server/auth/rbac";
import { GoogleButton } from "./google-button";
import { useAuthError } from "./use-auth-error";

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
  const t = useTranslations("Auth");
  const tRoles = useTranslations("Roles");
  const locale = useLocale();
  const authError = useAuthError();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    setPending(true);
    setError(null);
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email,
      password: String(form.get("password")),
      role: String(form.get("role")),
      locale,
      callbackURL: "/verify-email",
    });
    setPending(false);
    if (error) return setError(authError(error));
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="grid gap-2" role="status">
        <h2 className="font-medium">{t("register.checkInboxTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("register.checkInboxBody", { email: sentTo })}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4">
        <FormField label={t("register.name")} name="name" autoComplete="name" required maxLength={100} />
        <FormField label={t("email")} name="email" type="email" autoComplete="email" required />
        <FormField
          label={t("password")}
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          hint={t("register.passwordHint")}
        />
        <fieldset className="grid gap-2">
          <legend className="mb-1.5 text-sm font-medium">{t("register.role")}</legend>
          <div className="grid grid-cols-2 gap-2">
            {SELF_ASSIGNABLE_ROLES.map((role, i) => (
              <label
                key={role}
                className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary/5"
              >
                <input type="radio" name="role" value={role} defaultChecked={i === 0} className="accent-primary" />
                {tRoles(role)}
              </label>
            ))}
          </div>
        </fieldset>
        <FormMessage tone="error">{error}</FormMessage>
        <Button type="submit" size="lg" disabled={pending}>
          {t("register.submit")}
        </Button>
      </form>
      {googleEnabled && (
        <>
          <p className="text-center text-xs text-muted-foreground">{t("or")}</p>
          <GoogleButton callbackURL="/dashboard" />
        </>
      )}
      <p className="text-center text-sm text-muted-foreground">
        {t("register.haveAccount")}{" "}
        <Link href="/login" className="text-primary hover:underline">
          {t("register.login")}
        </Link>
      </p>
    </div>
  );
}
