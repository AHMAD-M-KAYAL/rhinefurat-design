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
import { normalizeCompanyFormData } from "@/lib/normalize/company.normalize";
import { useTranslations } from "@/providers/TranslationProvider";
import Navbar from "@/components/site-nav/Navbar";
import CompanyProfileForm from "@/components/company-profile/CompanyProfileForm";

async function getJson(path, signal) {
  const response = await fetch(path, {
    method: "GET",
    signal,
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

async function postJson(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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
  const [formData, setFormData] = useState({ countries: [], companyTypes: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const storedNotice = getProfileNotice();
    if (storedNotice) {
      setNotice(storedNotice);
      clearProfileNotice();
    }
  }, []);

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    const role = getStoredRole();
    if (role !== "company") {
      router.replace(`/${locale}`);
      return () => controller.abort();
    }
    const isProfileComplete = getStoredProfileComplete();
    if (isProfileComplete) {
      router.replace(`/${locale}`);
      return () => controller.abort();
    }

    async function loadFormData() {
      setIsLoading(true);
      setLoadError("");

      try {
        const [countriesResponse, typesResponse] = await Promise.all([
          getJson("/api/countries", controller.signal),
          getJson("/api/company-type", controller.signal),
        ]);
        if (!isActive) {
          return;
        }
        setFormData(
          normalizeCompanyFormData({
            countries: countriesResponse.data.data,
            companyTypes: typesResponse.data,
          })
        );
      } catch (error) {
        if (!isActive) {
          return;
        }
        setLoadError(error?.message || t("company.profile.page.loadError"));
      } finally {
        if (isActive) {
          setIsLoading(false);
          setIsReady(true);
        }
      }
    }

    loadFormData();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [locale, router]);

  if (!isReady || isLoading) {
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
            <CompanyProfileForm
              formData={formData}
              isLoading={isLoading}
              loadError={loadError}
              onSubmitProfile={(payload) => postJson("/api/company/store", payload)}
            />
          </div>
        </div>
      </main>
    </>
  );
}
