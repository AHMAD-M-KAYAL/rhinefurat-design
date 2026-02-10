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
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-background">
              RhineFurat<span className="text-accent">.</span>
            </h2>
            <p className="text-sm leading-relaxed text-background/60">{t("footer.aboutBody")}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-background/80">{t("footer.quickLinksTitle")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-background/60">
              {quickLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`${baseHref}${item.href}`}
                    className="transition hover:text-background"
                  >
                    {t(`footer.links.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-background/80">{t("footer.contactTitle")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-background/60">
              <li>{t("footer.addressLine1")}</li>
              <li>{t("footer.addressLine2")}</li>
              <li>
                <a
                  href={`mailto:${t("footer.email")}`}
                  className="text-accent transition hover:text-accent/80"
                >
                  {t("footer.email")}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-background/80">{t("footer.reviewsTitle")}</h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-background/10 bg-background/5 px-4 py-3.5">
                <p className="text-sm font-semibold text-background">
                  {t("footer.reviewGoogleTitle")}
                </p>
                <div className="mt-2 flex items-center gap-0.5 text-accent">
                  {starIcons}
                </div>
                <p className="mt-1.5 text-xs text-background/50">
                  {t("footer.reviewGoogleCount")}
                </p>
              </div>
              <div className="rounded-xl border border-background/10 bg-background/5 px-4 py-3.5">
                <p className="text-2xl font-bold text-background">
                  {t("footer.reviewClutchScore")}
                </p>
                <p className="mt-0.5 text-xs text-background/50">
                  {t("footer.reviewClutchLabel")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-background/10 pt-6">
          <div className="flex flex-col gap-4 text-sm text-background/50 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-6">
              {legalLinks.map((item) => (
                <Link
                  key={item.key}
                  href={`${baseHref}${item.href}`}
                  className="transition hover:text-background/80"
                >
                  {t(item.labelKey)}
                </Link>
              ))}
            </div>
            <p>{t("footer.copyright")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
