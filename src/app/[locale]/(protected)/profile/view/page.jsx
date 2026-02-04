"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/site-nav/Navbar";
import { useTranslations } from "@/providers/TranslationProvider";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  getLoginPath,
  getStoredRole,
  getStoredUser,
  getToken,
} from "@/lib/auth/auth-storage";
import { normalizeCompanyProfile } from "@/lib/normalize/company-show";
import { normalizeDeveloperProfile } from "@/lib/normalize/developer-show";
import { normalizePartnerProfile } from "@/lib/normalize/partner-show";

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

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

function buildDeveloperSections(profile, t) {
  const details = [
    { label: t("profileView.fields.firstName"), value: profile.firstName },
    { label: t("profileView.fields.lastName"), value: profile.lastName },
    { label: t("profileView.fields.jobTitle"), value: profile.jobTitle },
    {
      label: t("profileView.fields.expertiseLevel"),
      value: profile.expertiseLevel,
    },
    { label: t("profileView.fields.jobType"), value: profile.jobType },
    { label: t("profileView.fields.country"), value: profile.countryName },
    { label: t("profileView.fields.city"), value: profile.city },
  ].filter((item) => hasValue(item.value));

  const links = [
    {
      label: t("profileView.fields.github"),
      value: profile.github,
      isLink: true,
    },
    {
      label: t("profileView.fields.linkedin"),
      value: profile.linkedin,
      isLink: true,
    },
    {
      label: t("profileView.fields.portfolio"),
      value: profile.portfolio,
      isLink: true,
    },
  ].filter((item) => hasValue(item.value));

  const sections = [];

  if (details.length > 0) {
    sections.push({
      title: t("profileView.sections.details"),
      items: details,
    });
  }

  if (links.length > 0) {
    sections.push({
      title: t("profileView.sections.links"),
      items: links,
    });
  }

  if (hasValue(profile.cvUrl)) {
    sections.push({
      title: t("profileView.sections.documents"),
      items: [
        {
          label: t("profileView.fields.cv"),
          value: profile.cvUrl,
          isLink: true,
          linkLabel: t("profileView.downloadCv"),
        },
      ],
    });
  }

  return sections;
}

function buildCompanySections(profile, t) {
  const roleLabel = profile.user.role ? t(`auth.roles.${profile.user.role}`) : "";
  const fields = [
    { label: t("profileView.fields.email"), value: profile.user.email },
    { label: t("profileView.fields.phone"), value: profile.user.phone },
    { label: t("profileView.fields.role"), value: roleLabel },
    { label: t("profileView.fields.companyName"), value: profile.name },
    { label: t("profileView.fields.companyType"), value: profile.type },
    {
      label: t("profileView.fields.businessField"),
      value: profile.businessField,
    },
    { label: t("profileView.fields.country"), value: profile.countryName },
    { label: t("profileView.fields.city"), value: profile.city },
  ].filter((item) => hasValue(item.value));

  return fields.length > 0
    ? [
        {
          title: t("profileView.sections.company"),
          items: fields,
        },
      ]
    : [];
}

function buildPartnerSections(profile, t) {
  const roleLabel = profile.user.role ? t(`auth.roles.${profile.user.role}`) : "";
  const fields = [
    { label: t("profileView.fields.email"), value: profile.user.email },
    { label: t("profileView.fields.phone"), value: profile.user.phone },
    { label: t("profileView.fields.role"), value: roleLabel },
    { label: t("profileView.fields.partnerName"), value: profile.name },
    { label: t("profileView.fields.partnerType"), value: profile.type },
    {
      label: t("profileView.fields.specialization"),
      value: profile.specialization,
    },
    {
      label: t("profileView.fields.description"),
      value: profile.description,
    },
    { label: t("profileView.fields.country"), value: profile.countryName },
  ].filter((item) => hasValue(item.value));

  return fields.length > 0
    ? [
        {
          title: t("profileView.sections.partner"),
          items: fields,
        },
      ]
    : [];
}

export default function ProfileViewPage() {
  const { t } = useTranslations();
  const router = useRouter();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;

  const [role, setRole] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const hasLoadedRef = useRef(false);

  const roleConfig = useMemo(
    () => ({
      developer: {
        fetchProfile: (signal) =>
          getJson("/api/developer/show", signal).then(normalizeDeveloperProfile),
        editPath: `/${locale}/developer/update-profile`,
        buildSections: buildDeveloperSections,
      },
      company: {
        fetchProfile: (signal) =>
          getJson("/api/company/show", signal).then(normalizeCompanyProfile),
        editPath: `/${locale}/company/profile`,
        buildSections: buildCompanySections,
      },
      partner: {
        fetchProfile: (signal) =>
          getJson("/api/partner/show", signal).then(normalizePartnerProfile),
        editPath: `/${locale}/partner/update-profile`,
        buildSections: buildPartnerSections,
      },
    }),
    [locale]
  );

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace(getLoginPath(window.location.pathname));
      return;
    }

    const storedUser = getStoredUser();
    const storedRole = getStoredRole() || storedUser?.role;
    if (!storedRole || !roleConfig[storedRole]) {
      setError(t("profileView.errors.missingRole"));
      setIsLoading(false);
      return;
    }

    setRole(storedRole);
    setIsLoading(true);
    setError("");
    hasLoadedRef.current = false;

    const controller = new AbortController();
    roleConfig[storedRole]
      .fetchProfile(controller.signal)
      .then((response) => {
        setProfileData(response);
        hasLoadedRef.current = true;
      })
      .catch((err) => {
        if (err?.name === "AbortError") {
          return;
        }
        if (hasLoadedRef.current) {
          return;
        }
        setError(err?.message || t("profileView.errors.load"));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [locale, roleConfig, router, t]);

  const sections = useMemo(() => {
    if (!role || !profileData) {
      return [];
    }
    return roleConfig[role]?.buildSections(profileData, t, locale) || [];
  }, [locale, profileData, role, roleConfig, t]);

  const editPath = role ? roleConfig[role]?.editPath : `/${locale}`;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] px-4 pb-16 pt-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <section className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#2f6a35]">
                  {t("profileView.badge")}
                </span>
                <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                  {t("profileView.title")}
                </h1>
                <p className="text-sm text-slate-600 sm:text-base">
                  {t("profileView.subtitle")}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#398141]/40 hover:text-[#398141] disabled:cursor-not-allowed disabled:opacity-60"
                onClick={() => router.push(editPath)}
                disabled={!role || isLoading}
              >
                {t("profileView.editButton")}
              </button>
            </div>
          </section>

          {isLoading && (
            <section className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
              <div className="animate-pulse space-y-4">
                <div className="h-4 w-40 rounded-full bg-slate-200" />
                <div className="grid gap-4 sm:grid-cols-2">
                  {[...Array(4)].map((_, index) => (
                    <div
                      key={`skeleton-${index}`}
                      className="h-20 rounded-2xl bg-slate-100"
                    />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-500">
                {t("profileView.loading")}
              </p>
            </section>
          )}

          {!isLoading && error && (
            <section className="rounded-3xl border border-rose-200/70 bg-white/90 p-6 text-sm text-rose-600 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
              {error}
            </section>
          )}

          {!isLoading && !error && sections.length === 0 && (
            <section className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 text-sm text-slate-600 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
              {t("profileView.empty")}
            </section>
          )}

          {!isLoading &&
            !error &&
            sections.map((section) => (
              <section
                key={section.title}
                className="rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]"
              >
                <h2 className="text-lg font-semibold text-slate-900">
                  {section.title}
                </h2>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {section.items.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-4"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-400">
                        {item.label}
                      </p>
                      {item.isLink ? (
                        <a
                          href={item.value}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#2f6a35] underline-offset-4 hover:underline"
                        >
                          {item.linkLabel || item.value}
                        </a>
                      ) : (
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          {item.value}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}

          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/profile`}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#398141]/40 hover:text-[#398141]"
            >
              {t("profileView.backToSettings")}
            </Link>
            <Link
              href={`/${locale}`}
              className="text-sm font-semibold text-slate-500 hover:text-slate-700"
            >
              {t("profileView.backHome")}
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
