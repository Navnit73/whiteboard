"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useAuthError } from "@/components/auth/use-auth-error";
import { FormField } from "@/components/form-field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function ProfileForm({ name, email, roleLabel }: { name: string; email: string; roleLabel: string }) {
  const t = useTranslations("Settings");
  const tCommon = useTranslations("Common");
  const authError = useAuthError();
  const router = useRouter();
  const [status, setStatus] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const { error } = await authClient.updateUser({ name: String(new FormData(e.currentTarget).get("name")).trim() });
    setPending(false);
    setStatus(error ? { tone: "error", text: authError(error)! } : { tone: "success", text: tCommon("saved") });
    if (!error) router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <FormField label={t("name")} name="name" defaultValue={name} required maxLength={100} autoComplete="name" />
      <FormField label={t("email")} name="email" defaultValue={email} readOnly disabled />
      <FormField label={t("role")} name="role" defaultValue={roleLabel} readOnly disabled />
      {status && <FormMessage tone={status.tone}>{status.text}</FormMessage>}
      <Button type="submit" className="justify-self-start" disabled={pending}>
        {pending ? tCommon("saving") : tCommon("save")}
      </Button>
    </form>
  );
}
