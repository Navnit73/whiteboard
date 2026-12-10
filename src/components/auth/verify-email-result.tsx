"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";

/** Better Auth redirects here after /api/auth/verify-email, adding ?error=... when the token is bad. */
export function VerifyEmailResult() {
  const t = useTranslations("Auth");
  const failed = Boolean(useSearchParams().get("error"));
  return (
    <div className="grid gap-4">
      <h1 className="text-xl font-semibold">{failed ? t("verify.errorTitle") : t("verify.successTitle")}</h1>
      <p className="text-sm text-muted-foreground" role={failed ? "alert" : "status"}>
        {failed ? t("verify.errorBody") : t("verify.successBody")}
      </p>
      <Link href={failed ? "/login" : "/dashboard"} className={buttonVariants({ size: "lg" })}>
        {failed ? t("login.submit") : t("verify.continue")}
      </Link>
    </div>
  );
}
