"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { getProfileNotice, clearProfileNotice } from "@/lib/auth/auth-storage";
import { useTranslations } from "@/providers/TranslationProvider";

export default function CompleteProfilePage() {
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;

  useEffect(() => {
    const storedNotice = getProfileNotice();
    if (storedNotice) {
      setNotice(storedNotice);
      clearProfileNotice();
    }
  }, []);

  return (
    <div className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-semibold text-emerald-950">
          {t("auth.profile.title")}
        </h1>
        <p className="text-sm text-emerald-900/70">
          {notice || t("auth.profile.notice")}
        </p>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
          {t("auth.profile.placeholder")}
        </div>
        <button
          className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
          type="button"
          onClick={() => router.push(`/${locale}`)}
        >
          {t("auth.profile.skip")}
        </button>
      </div>
    </div>
  );
}

