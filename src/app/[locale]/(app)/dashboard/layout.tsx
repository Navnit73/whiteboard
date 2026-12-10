import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { NavLinks } from "@/components/app/nav-links";
import { SignOutButton } from "@/components/app/sign-out-button";

export default async function DashboardLayout({ children }: LayoutProps<"/[locale]/dashboard">) {
  const t = await getTranslations("Common");
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
          <Link href="/dashboard" className="font-semibold tracking-tight">
            {t("appName")}
          </Link>
          <NavLinks />
          <div className="ml-auto">
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
