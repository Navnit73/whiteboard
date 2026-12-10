import { getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";

export default async function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const t = await getTranslations("Common");
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-muted/40 px-4 py-12">
      <p className="text-lg font-semibold tracking-tight">{t("appName")}</p>
      <main className="w-full max-w-sm">{children}</main>
      <div className="w-40">
        <LocaleSwitcher />
      </div>
    </div>
  );
}
