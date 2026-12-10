import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ScratchpadLoader } from "@/components/app/scratchpad-loader";
import { requireUser } from "@/server/auth/session";

export async function generateMetadata() {
  const t = await getTranslations("Editor");
  return { title: t("scratchpad") };
}

export default function ScratchpadPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-canvas" aria-busy="true" />}>
      <SignedIn />
    </Suspense>
  );
}

async function SignedIn() {
  await requireUser();
  return <ScratchpadLoader />;
}
