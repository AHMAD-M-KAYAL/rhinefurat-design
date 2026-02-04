"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { getStoredProfileComplete, getStoredRole } from "@/lib/auth/auth-storage";
import { normalizeCountries } from "@/lib/normalize/countries";
import { normalizeJobTypes } from "@/lib/normalize/job-type";
import { normalizeExpertiseLevels } from "@/lib/normalize/expertise-level";
import { normalizeExpertiseIndexNav } from "@/lib/normalize/expertise-index-nav";
import { useTranslations } from "@/providers/TranslationProvider";
import Navbar from "@/components/site-nav/Navbar";
import ProfileForm from "@/components/developer-profile/ProfileForm";

async function getJson(path, signal) {
  const response = await fetch(path, { method: "GET", signal });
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

async function postFormData(path, formData) {
  const response = await fetch(path, {
    method: "POST",
    body: formData,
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

export default function DeveloperCreateProfilePage() {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;
  const [isReady, setIsReady] = useState(false);
  const [formData, setFormData] = useState({
    countries: [],
    jobTypes: [],
    expertiseLevels: [],
    expertises: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const role = getStoredRole();
    if (role !== "developer") {
      router.replace(`/${locale}`);
      return;
    }
    const isProfileComplete = getStoredProfileComplete();
    if (isProfileComplete) {
      router.replace(`/${locale}`);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsReady(true);
  }, [locale, router]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    let isActive = true;
    const controller = new AbortController();

    async function loadFormData() {
      setIsLoading(true);
      setLoadError("");

      try {
        const [
          countriesResponse,
          jobTypesResponse,
          expertiseLevelsResponse,
          expertisesResponse,
        ] = await Promise.all([
          getJson("/api/countries", controller.signal),
          getJson("/api/job-type", controller.signal),
          getJson("/api/expertise-level", controller.signal),
          getJson("/api/expertise/index-nav", controller.signal),
        ]);

        if (!isActive) {
          return;
        }

        setFormData({
          countries: normalizeCountries(countriesResponse),
          jobTypes: normalizeJobTypes(jobTypesResponse),
          expertiseLevels: normalizeExpertiseLevels(expertiseLevelsResponse),
          expertises: normalizeExpertiseIndexNav(expertisesResponse),
        });
      } catch (error) {
        if (!isActive) {
          return;
        }
        setLoadError(
          error?.message || t("developer.profile.update.loadError")
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [isReady, t]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-emerald-700">
        {t("developer.profile.create.checkingRole")}
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] px-4 pb-16 pt-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#2f6a35]">
                {t("developer.profile.create.badge")}
              </span>
              <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                {t("developer.profile.create.title")}
              </h1>
              <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
                {t("developer.profile.create.subtitle")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600">
                {t("developer.profile.create.time")}
              </span>
              <button
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
                type="button"
                onClick={() => router.push(`/${locale}`)}
              >
                {t("developer.profile.create.skip")}
              </button>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <aside className="space-y-6 rounded-3xl border border-[#398141]/12 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,26,20,0.08)] backdrop-blur">
              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-slate-900">
                  {t("developer.profile.create.whyTitle")}
                </h2>
                <p className="text-sm text-slate-600">
                  {t("developer.profile.create.whyBody")}
                </p>
              </div>
              <div className="rounded-2xl border border-[#398141]/15 bg-[#398141]/10 p-4 text-sm text-[#2f6a35]">
                {t("developer.profile.create.tip")}
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#398141]" />
                  <p>{t("developer.profile.create.bullets.expertise")}</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#398141]" />
                  <p>{t("developer.profile.create.bullets.links")}</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#398141]" />
                  <p>{t("developer.profile.create.bullets.cv")}</p>
                </div>
              </div>
            </aside>

            <div className="space-y-6 rounded-3xl border border-[#398141]/12 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,26,20,0.08)] backdrop-blur">
              <ProfileForm
                formData={formData}
                isLoading={isLoading}
                loadError={loadError}
                onSubmitProfile={(payload) =>
                  postFormData("/api/developer/store", payload)
                }
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
