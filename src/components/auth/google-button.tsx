"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({ callbackURL }: { callbackURL: string }) {
  const t = useTranslations("Auth");
  const [pending, setPending] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={pending}
      onClick={() => {
        setPending(true);
        void authClient.signIn.social({ provider: "google", callbackURL });
      }}
    >
      {t("google")}
    </Button>
  );
}
