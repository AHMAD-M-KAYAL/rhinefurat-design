"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { useTranslations } from "@/providers/TranslationProvider";
import {
  defaultLocale,
  isSupportedLocale,
} from "@/lib/i18n/config";
import {
  getLoginPath,
  getStoredRole,
  getStoredUser,
  getToken,
} from "@/lib/auth/auth-storage";
import { fetchDeveloperProfile } from "@/api-client/developer-profile";
import { fetchCompanyProfile } from "@/api-client/company-profile";
import { fetchPartnerProfile } from "@/api-client/partner-profile";

function resolveRoleProfile(payload, candidates) {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  return (
    candidates.find(
      (candidate) =>
        candidate && typeof candidate === "object" && !Array.isArray(candidate)
    ) || null
  );
}

function normalizeText(value) {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value === "object") {
    return (
      value?.name ??
      value?.label ??
      value?.title ??
      value?.value ??
      ""
    );
  }
  return String(value).trim();
}

function hasValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return value !== undefined && value !== null && String(value).trim() !== "";
}

function buildDeveloperSections(profile, t) {
  const source = resolveRoleProfile(profile, [
    profile?.developer_profile,
    profile?.developerProfile,
    profile?.developer,
    profile?.profile,
    profile?.data?.profile,
    profile?.data?.developer,
    profile?.data,
    profile,
  ]);

  if (!source) {
    return [];
  }

  const countryName =
    source?.country?.name ||
    source?.country?.label ||
    source?.country?.title ||
    source?.country_name;

  const cvUrl =
    source?.pdf_url ||
    source?.cv_url ||
    source?.resume_url ||
    source?.pdf ||
    source?.cv;

  const links = [
    {
      label: t("profileView.fields.github"),
      value: source?.github,
      isLink: true,
    },
    {
      label: t("profileView.fields.linkedin"),
      value: source?.linkedin,
      isLink: true,
    },
    {
      label: t("profileView.fields.portfolio"),
      value: source?.portfolio,
      isLink: true,
    },
  ].filter((item) => hasValue(item.value));

  const expertises = Array.isArray(source?.expertises)
    ? source.expertises
    : Array.isArray(source?.expertise)
    ? source.expertise
    : [];

  const expertiseItems = expertises
    .map((item) => {
      const title =
        item?.expertise?.title ||
        item?.expertise?.name ||
        item?.title ||
        item?.name ||
        item?.label;
      const technologies = Array.isArray(item?.technologies)
        ? item.technologies
        : Array.isArray(item?.technology)
        ? item.technology
        : [];
      const techLabels = technologies
        .map(
          (tech) =>
            tech?.title ||
            tech?.name ||
            tech?.label ||
            tech?.value ||
            null
        )
        .filter((tech) => tech);
      if (!title) {
        return null;
      }
      return { title, technologies: techLabels };
    })
    .filter(Boolean);

  const details = [
    { label: t("profileView.fields.firstName"), value: source?.first_name },
    { label: t("profileView.fields.lastName"), value: source?.last_name },
    { label: t("profileView.fields.jobTitle"), value: source?.job_title },
    {
      label: t("profileView.fields.expertiseLevel"),
      value: source?.expertise_level?.label || source?.expertise_level,
    },
    { label: t("profileView.fields.country"), value: countryName },
    { label: t("profileView.fields.city"), value: source?.city },
    {
      label: t("profileView.fields.jobType"),
      value: source?.job_type?.label || source?.job_type,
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

  if (hasValue(cvUrl)) {
    sections.push({
      title: t("profileView.sections.documents"),
      items: [
        {
          label: t("profileView.fields.cv"),
          value: cvUrl,
          isLink: true,
          linkLabel: t("profileView.downloadCv"),
        },
      ],
    });
  }

  if (expertiseItems.length > 0) {
    sections.push({
      title: t("profileView.sections.expertise"),
      items: expertiseItems,
      isExpertiseList: true,
    });
  }

  return sections;
}

function resolveCompanyUser(payload) {
  return (
    payload?.data?.data?.user ??
    payload?.data?.user ??
    payload?.user ??
    payload?.data?.data?.profile?.user ??
    payload?.data?.profile?.user ??
    null
  );
}

function buildCompanySections(profile, t, locale) {
  const source = resolveRoleProfile(profile, [
    profile?.company_profile,
    profile?.companyProfile,
    profile?.company,
    profile?.profile,
    profile?.data?.profile,
    profile?.data?.company,
    profile?.data?.data?.profile,
    profile?.data?.data?.company,
    profile?.data?.data,
    profile?.data,
    profile,
  ]);

  if (!source) {
    return [];
  }

  const user = resolveCompanyUser(profile) || source?.user || null;
  const roleLabel = user?.role ? t(`auth.roles.${user.role}`) : "";
  const countryName =
    source?.country?.name ||
    source?.country?.label ||
    source?.country?.title ||
    source?.country_name;
  const createdAtLabel = formatDateTime(source?.created_at, locale);
  const updatedAtLabel = formatDateTime(source?.updated_at, locale);

  const fields = [
    { label: t("profileView.fields.email"), value: user?.email },
    { label: t("profileView.fields.phone"), value: user?.phone_number },
    { label: t("profileView.fields.role"), value: roleLabel },
    { label: t("profileView.fields.companyName"), value: source?.name },
    {
      label: t("profileView.fields.companyType"),
      value: normalizeText(source?.type) || normalizeText(source?.company_type),
    },
    {
      label: t("profileView.fields.businessField"),
      value: source?.busnesis_field || source?.business_field,
    },
    { label: t("profileView.fields.country"), value: countryName },
    { label: t("profileView.fields.city"), value: source?.city },
    { label: t("profileView.fields.createdAt"), value: createdAtLabel },
    { label: t("profileView.fields.updatedAt"), value: updatedAtLabel },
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

function formatDateTime(value, locale) {
  if (!value) {
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(locale || undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch (error) {
    return date.toLocaleString();
  }
}

function resolvePartnerUser(payload) {
  return (
    payload?.data?.data?.user ??
    payload?.data?.user ??
    payload?.user ??
    payload?.data?.data?.profile?.user ??
    payload?.data?.profile?.user ??
    null
  );
}

function buildPartnerSections(profile, t, locale) {
  const source = resolveRoleProfile(profile, [
    profile?.partner_profile,
    profile?.partnerProfile,
    profile?.partner,
    profile?.profile,
    profile?.data?.profile,
    profile?.data?.partner,
    profile?.data?.data?.profile,
    profile?.data?.data?.partner,
    profile?.data?.data,
    profile?.data,
    profile,
  ]);

  if (!source) {
    return [];
  }

  const user = resolvePartnerUser(profile) || source?.user || null;
  const roleLabel = user?.role ? t(`auth.roles.${user.role}`) : "";
  const createdAtLabel = formatDateTime(source?.created_at, locale);
  const updatedAtLabel = formatDateTime(source?.updated_at, locale);
  const countryName =
    source?.country?.name ||
    source?.country?.label ||
    source?.country?.title ||
    source?.country_name;

  const fields = [
    { label: t("profileView.fields.email"), value: user?.email },
    { label: t("profileView.fields.phone"), value: user?.phone_number },
    { label: t("profileView.fields.role"), value: roleLabel },
    { label: t("profileView.fields.partnerName"), value: source?.name },
    {
      label: t("profileView.fields.partnerType"),
      value: normalizeText(source?.type) || normalizeText(source?.entity_type),
    },
    {
      label: t("profileView.fields.specialization"),
      value: source?.Specialization || source?.specialization,
    },
    {
      label: t("profileView.fields.description"),
      value: source?.description,
    },
    { label: t("profileView.fields.country"), value: countryName },
    { label: t("profileView.fields.createdAt"), value: createdAtLabel },
    { label: t("profileView.fields.updatedAt"), value: updatedAtLabel },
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
        fetchProfile: fetchDeveloperProfile,
        editPath: `/${locale}/developer/update-profile`,
        completePath: `/${locale}/developer/create-profile`,
        buildSections: buildDeveloperSections,
      },
      company: {
        fetchProfile: fetchCompanyProfile,
        editPath: `/${locale}/company/profile`,
        completePath: `/${locale}/complete-profile`,
        buildSections: buildCompanySections,
      },
      partner: {
        fetchProfile: fetchPartnerProfile,
        editPath: `/${locale}/partner/update-profile`,
        completePath: `/${locale}/partner/create-profile`,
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
      .fetchProfile(locale, controller.signal)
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

                {section.isExpertiseList ? (
                  <div className="mt-4 space-y-4">
                    {section.items.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-4"
                      >
                        <p className="text-sm font-semibold text-slate-800">
                          {item.title}
                        </p>
                        {Array.isArray(item.technologies) &&
                          item.technologies.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {item.technologies.map((tech) => (
                                <span
                                  key={`${item.title}-${tech}`}
                                  className="rounded-full border border-[#398141]/20 bg-white px-3 py-1 text-xs font-semibold text-[#2f6a35]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                ) : (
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
                )}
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
