"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  clearProfileNotice,
  getProfileNotice,
  getStoredProfileComplete,
  getStoredRole,
} from "@/lib/auth/auth-storage";
import { useTranslations } from "@/providers/TranslationProvider";
import Navbar from "@/components/navigation/Navbar";
import CompanyCreateProfileForm from "@/components/form/CompanyCreateProfileForm";

export default function CompleteProfilePage() {
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const storedNotice = getProfileNotice();
    if (storedNotice) {
      setNotice(storedNotice);
      clearProfileNotice();
    }
  }, []);

  useEffect(() => {
    const role = getStoredRole();
    if (role !== "company") {
      router.replace(`/${locale}`);
      return;
    }
    const isProfileComplete = getStoredProfileComplete();
    if (isProfileComplete) {
      router.replace(`/${locale}`);
      return;
    }
    setIsReady(true);
  }, [locale, router]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-emerald-700">
        {t("auth.session.checking")}
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] px-4 pb-16 pt-10">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                {t("auth.profile.title")}
              </h1>
              <p className="text-sm text-slate-600">
                {notice || t("auth.profile.notice")}
              </p>
            </div>
            <button
              className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
              type="button"
              onClick={() => router.push(`/${locale}`)}
            >
              {t("auth.profile.skip")}
            </button>
          </div>

          <div className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
            <CompanyCreateProfileForm />
          </div>
        </div>
      </main>
    </>
  );
}

