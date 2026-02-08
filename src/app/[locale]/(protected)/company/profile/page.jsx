"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  getStoredProfileComplete,
  getStoredRole,
  getToken,
} from "@/lib/auth/auth-storage";
import { normalizeCompanyProfile } from "@/lib/normalize/company-show";
import { normalizeCompanyFormData } from "@/lib/normalize/company.normalize";
import { useTranslations } from "@/providers/TranslationProvider";
import Navbar from "@/components/site-nav/Navbar";
import CompanyProfileForm from "@/components/company-profile/CompanyProfileForm";

async function getJson(path, signal) {
  const token = getToken();
  const response = await fetch(path, {
    method: "GET",
    signal,
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Request failed.";
    throw new Error(message);
  }

  return payload;
}

async function postJson(path, body) {
  const token = getToken();
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    credentials: "include",
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Request failed.";
    throw new Error(message);
  }

  return payload;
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
  const [formData, setFormData] = useState({ countries: [], companyTypes: [] });
  const [profileComplete] = useState(getStoredProfileComplete());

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
        const [profileResponse, countriesResponse, typesResponse] = await Promise.all([
          getJson("/api/company/show", controller.signal),
          getJson("/api/countries", controller.signal),
          getJson("/api/company-type", controller.signal),
        ]);
        if (!isActive) {
          return;
        }
        const profile = normalizeCompanyProfile(profileResponse);
        const normalizedFormData = normalizeCompanyFormData({
          countries: countriesResponse.data.data,
          companyTypes: typesResponse.data,
        });
        setFormData(normalizedFormData);
        setPrefill({
          values: {
            name: profile.name,
            type: profile.type,
            busnesis_field: profile.businessField,
            description: profile.description,
            website: profile.website ?? "",
            country_id: profile.countryId,
            city: profile.city,
          },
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
              <CompanyProfileForm
                mode="update"
                initialValues={prefill.values}
                formData={formData}
                isLoading={isLoading}
                loadError={loadError}
                onSubmitProfile={(payload) => postJson("/api/company/update", payload)}
              />
            )}
          </div>
        </div>
      </main>
    </>
  );
}
