"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useTranslations } from "@/providers/TranslationProvider";
import useReducedMotion from "@/hooks/useReducedMotion";
import useTypingText from "@/hooks/useTypingText";

export default function Hero({ title, description }) {
  const { locale, t } = useTranslations();
  const prefersReducedMotion = useReducedMotion();
  const headline = t("hero.headlineStart");
  const eyebrow = t("hero.eyebrow");
  const subtitle = t("hero.subtitle");
  const safeEyebrow = eyebrow !== "hero.eyebrow" ? eyebrow : "RhineFurat";
  const heroTitle = title ?? (headline !== "hero.headlineStart" ? headline : safeEyebrow);
  const heroDescription =
    description ?? (subtitle !== "hero.subtitle" ? subtitle : "");

  const typedPhrases = useMemo(() => {
    const value = t("hero.typedPhrases");
    const list = Array.isArray(value)
      ? value
      : typeof value === "string"
        ? [value]
        : [];
    const cleaned = list.filter(Boolean).filter((word) => word !== "hero.typedPhrases");
    return cleaned;
  }, [locale, t]);

  const typedText = useTypingText(typedPhrases, prefersReducedMotion);
  const displayText = typedText || typedPhrases[0] || "";
  const accessibleHeadline = `${heroTitle} ${typedPhrases[0] || ""} `
    .replace(/\s+/g, " ")
    .trim();

  return (
    <section className="relative flex min-h-[70svh] items-center overflow-hidden bg-white text-slate-900 sm:min-h-[75svh] lg:min-h-[85svh]">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(57,129,65,0.18),transparent_55%)]" />
        <div className="absolute -left-20 top-24 h-64 w-64 rounded-full bg-[#398141]/15 blur-3xl hero-float" />
        <div className="absolute right-0 top-0 h-80 w-80 translate-x-1/3 -translate-y-1/3 rounded-full bg-[#f7f700]/20 blur-3xl hero-float" />
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.98)_0%,rgba(247,247,0,0.12)_55%,rgba(255,255,255,0.98)_100%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 py-14 sm:py-20 lg:py-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="hero-fade-up inline-flex items-center gap-2 rounded-full border border-[#398141]/25 bg-[#f7f700]/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#398141]">
            {t("hero.eyebrow")}
          </span>

          <h1
            className="hero-fade-up-delay-1 mt-6 text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl md:text-6xl"
            style={{ fontFamily: '"Palatino Linotype", "Book Antiqua", Palatino, serif' }}
            aria-label={accessibleHeadline}
          >
            <span className="block text-slate-900">{heroTitle}</span>
            {displayText ? (
              <span className="mt-3 block text-[#398141]" aria-hidden="true">
                <span className="inline-flex items-baseline">
                  <span>{displayText}</span>
                  <span className="ml-2 inline-block h-[1em] w-[2px] bg-current hero-caret" />
                </span>
              </span>
            ) : null}
          </h1>

          <p className="hero-fade-up-delay-2 mt-6 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            {heroDescription}
          </p>

          <div className="hero-fade-up-delay-3 mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href={`/${locale}#contact`}
              className="w-full rounded-full bg-[#398141] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#398141]/90 sm:w-auto sm:text-base"
            >
              {t("hero.MakeAppointment")}
            </Link>
 
          </div>
        </div>
      </div>
    </section>
  );
}
