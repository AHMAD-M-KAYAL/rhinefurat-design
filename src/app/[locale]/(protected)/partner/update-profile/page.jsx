"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  getStoredProfileComplete,
  getStoredRole,
} from "@/lib/auth/auth-storage";
import { normalizeEntityTypes } from "@/lib/normalize/entity-type";
import { normalizePartnerProfile } from "@/lib/normalize/partner-show";
import { useTranslations } from "@/providers/TranslationProvider";
import Navbar from "@/components/site-nav/Navbar";
import PartnerProfileForm from "@/components/partner-profile/PartnerProfileForm";

async function getJson(path) {
  const response = await fetch(path, { method: "GET" });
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

export default function PartnerUpdateProfilePage() {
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
  const [entityTypes, setEntityTypes] = useState([]);

  useEffect(() => {
    let isActive = true;
    const role = getStoredRole();
    if (role !== "partner") {
      router.replace(`/${locale}`);
      return;
    }
    const isProfileComplete = getStoredProfileComplete();
    if (!isProfileComplete) {
      router.replace(`/${locale}/partner/create-profile`);
      return;
    }

    async function loadProfile() {
      setIsLoading(true);
      setLoadError("");

      try {
        const [response, entityTypesResponse] = await Promise.all([
          getJson("/api/partner/show"),
          getJson("/api/entity-type"),
        ]);
        if (!isActive) {
          return;
        }
        const profile = normalizePartnerProfile(response);
        setEntityTypes(normalizeEntityTypes(entityTypesResponse));
        setPrefill({
          values: {
            name: profile.name,
            type: profile.type,
            description: profile.description,
            specialization: profile.specialization,
          },
        });
      } catch (error) {
        if (!isActive) {
          return;
        }
        setLoadError(
          error?.message || t("partner.profile.update.loadError")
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
    };
  }, [locale, router, t]);

  if (!isReady || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-emerald-700">
        {t("partner.profile.update.loading")}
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
              <span className="inline-flex items-center gap-2 rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#2f6a35]">
                {t("partner.profile.update.badge")}
              </span>
              <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                {t("partner.profile.update.title")}
              </h1>
              <p className="text-sm text-slate-600">
                {t("partner.profile.update.subtitle")}
              </p>
            </div>
            <button
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
              type="button"
              onClick={() => router.push(`/${locale}`)}
            >
              {t("partner.profile.update.back")}
            </button>
          </div>

          <div className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
            {loadError ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">
                {loadError}
              </div>
            ) : (
              <PartnerProfileForm
                mode="update"
                initialValues={prefill.values}
                entityTypes={entityTypes}
                isLoading={isLoading}
                loadError={loadError}
                onSubmitProfile={(payload) =>
                  postJson("/api/partner/update", payload)
                }
              />
            )}
          </div>
        </div>
      </main>
    </>
  );
}
