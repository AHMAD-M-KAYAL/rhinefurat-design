 "use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";

export default function DashboardPage() {
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;
  return (
    <div className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-3xl font-semibold text-emerald-950">
          {t("dashboard.title")}
        </h1>
        <p className="text-base text-emerald-900/70">
          {t("dashboard.subtitle")}
        </p>
        <Link
          className="inline-flex items-center rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:border-emerald-300"
          href={`/${locale}`}
        >
          {t("dashboard.backHome")}
        </Link>
      </div>
    </div>
  );
}
