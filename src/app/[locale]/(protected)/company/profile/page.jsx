"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  getStoredRole,
  getStoredUser,
  normalizeProfileComplete,
  setStoredUser,
} from "@/lib/auth/auth-storage";
import { fetchCompanyProfile } from "@/api-client/company-profile";
import { buildCompanyProfilePrefill } from "@/lib/company/profile-utils";
import { useTranslations } from "@/providers/TranslationProvider";
import Navbar from "@/components/navigation/Navbar";
import CompanyCreateProfileForm from "@/components/form/CompanyCreateProfileForm";

function resolveProfileComplete(response) {
  return (
    response?.data?.data?.user?.is_profile_complete ??
    response?.data?.user?.is_profile_complete ??
    response?.user?.is_profile_complete ??
    response?.data?.is_profile_complete ??
    response?.is_profile_complete ??
    response?.data?.profile_complete ??
    response?.profile_complete ??
    null
  );
}

function inferProfileComplete(values) {
  if (!values || typeof values !== "object") {
    return false;
  }
  return Boolean(
    values.name &&
      values.type &&
      values.busnesis_field &&
      values.description &&
      values.country_id &&
      values.city
  );
}

export default function CompanyProfilePage() {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [prefill, setPrefill] = useState({ values: {} });
  const [profileComplete, setProfileComplete] = useState(false);

  const statusLabel = useMemo(
    () =>
      profileComplete
        ? t("company.profile.page.statusComplete")
        : t("company.profile.page.statusIncomplete"),
    [profileComplete, t]
  );

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    const role = getStoredRole();
    if (role !== "company") {
      router.replace(`/${locale}`);
      return () => {
        controller.abort();
      };
    }

    async function loadProfile() {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await fetchCompanyProfile(locale, controller.signal);
        if (!isActive) {
          return;
        }
        const data = response?.data?.data ?? response?.data ?? response ?? {};
        const prefillData = buildCompanyProfilePrefill(data);
        setPrefill(prefillData);

        const profileCompleteValue = resolveProfileComplete(response);
        const normalizedComplete =
          profileCompleteValue === null || profileCompleteValue === undefined
            ? inferProfileComplete(prefillData.values)
            : normalizeProfileComplete(profileCompleteValue);
        setProfileComplete(normalizedComplete);

        const storedUser = getStoredUser();
        setStoredUser({
          ...(storedUser && typeof storedUser === "object" ? storedUser : {}),
          is_profile_complete: normalizedComplete,
        });
      } catch (error) {
        if (!isActive) {
          return;
        }
        setLoadError(
          error?.message || t("company.profile.page.loadError")
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
          setIsReady(true);
        }
      }
    }

    loadProfile();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [locale, router, t]);

  if (!isReady || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-emerald-700">
        {t("company.profile.page.loading")}
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] px-4 pb-16 pt-10">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#2f6a35]">
                {t("company.profile.page.badge")}
              </span>
              <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                {t("company.profile.page.title")}
              </h1>
              <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
                {t("company.profile.page.subtitle")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600">
                {statusLabel}
              </span>
              <button
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
                type="button"
                onClick={() => router.push(`/${locale}`)}
              >
                {t("company.profile.page.back")}
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
            {loadError ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">
                {loadError}
              </div>
            ) : (
              <CompanyCreateProfileForm
                mode="update"
                initialValues={prefill.values}
                redirectPath={`/${locale}/dashboard`}
              />
            )}
          </div>
        </div>
      </main>
    </>
  );
}
