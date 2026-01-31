"use client";

import Link from "next/link";
import { useTranslations } from "@/providers/TranslationProvider";

const starIcons = Array.from({ length: 5 }, (_, index) => (
  <svg
    key={`star-${index}`}
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 3.5 14.9 9.2l6.3.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.3-.9L12 3.5Z" />
  </svg>
));

export default function Footer() {
  const { locale, t } = useTranslations();
  const baseHref = `/${locale}`;

  const quickLinks = [
    { key: "services", href: "#services" },
    { key: "about", href: "#about" },
    { key: "blog", href: "#blog" },
    { key: "contact", href: "#contact" },
  ];

  const legalLinks = [
    { key: "terms", href: "#terms", labelKey: "footer.legalTerms" },
    { key: "disclaimer", href: "#disclaimer", labelKey: "footer.legalDisclaimer" },
    { key: "privacy", href: "#privacy", labelKey: "footer.legalPrivacy" },
    { key: "cookies", href: "#cookies", labelKey: "footer.legalCookies" },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-700">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">
              RhineFurat<span className="text-[#f7f700]">.</span>
            </h2>
            <p className="text-sm leading-7 text-slate-600">{t("footer.aboutBody")}</p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">{t("footer.quickLinksTitle")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {quickLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`${baseHref}${item.href}`}
                    className="transition hover:text-[#398141]"
                  >
                    {t(`footer.links.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold">{t("footer.contactTitle")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>{t("footer.addressLine1")}</li>
              <li>{t("footer.addressLine2")}</li>
              <li>
                <a
                  href={`mailto:${t("footer.email")}`}
                  className="text-[#398141] transition hover:text-[#398141]/80"
                >
                  {t("footer.email")}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold">{t("footer.reviewsTitle")}</h3>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                <p className="text-sm font-semibold text-slate-900">
                  {t("footer.reviewGoogleTitle")}
                </p>
                <div className="mt-2 flex items-center gap-1 text-[#f7f700]">
                  {starIcons}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {t("footer.reviewGoogleCount")}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                <p className="text-2xl font-semibold text-slate-900">
                  {t("footer.reviewClutchScore")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {t("footer.reviewClutchLabel")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6">
          <div className="flex flex-col gap-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-4">
              {legalLinks.map((item) => (
                <Link
                  key={item.key}
                  href={`${baseHref}${item.href}`}
                  className="transition hover:text-[#398141]"
                >
                  {t(item.labelKey)}
                </Link>
              ))}
            </div>
            <p className="text-slate-500">{t("footer.copyright")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
