"use client";

import { useMemo } from "react";
import { useTranslations } from "@/providers/TranslationProvider";
import useReducedMotion from "@/hooks/useReducedMotion";
import useTypingText from "@/hooks/useTypingText";

export default function Hero({ title, description }) {
  const { t } = useTranslations();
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
    return cleaned.slice(0, 1);
  }, [t]);

  const typedText = useTypingText(typedPhrases, prefersReducedMotion);
  const displayText = typedText || typedPhrases[0] || "";
  const accessibleHeadline = `${heroTitle} ${typedPhrases[0] || ""} `
    .replace(/\s+/g, " ")
    .trim();

  return (
    <section className="relative flex min-h-[60svh] items-center overflow-hidden bg-background text-foreground sm:min-h-[65svh] lg:min-h-[75svh]">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(57,129,65,0.08),transparent)]" />
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-primary/[0.06] blur-3xl hero-float" />
        <div className="absolute right-0 top-0 h-64 w-64 translate-x-1/3 -translate-y-1/4 rounded-full bg-accent/[0.08] blur-3xl hero-float" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-6 py-16 sm:py-24 lg:py-28">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="hero-fade-up inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-light px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-primary">
            {t("hero.eyebrow")}
          </span>

          <h1
            className="hero-fade-up-delay-1 mt-8 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            aria-label={accessibleHeadline}
          >
            <span className="block">{heroTitle}</span>
            {displayText ? (
              <span className="mt-2 block text-primary" aria-hidden="true">
                <span className="inline-flex items-baseline">
                  <span>{displayText}</span>
                  <span className="ml-1 inline-block h-[1em] w-[2px] bg-current hero-caret" />
                </span>
              </span>
            ) : null}
          </h1>

          <p className="hero-fade-up-delay-2 mt-6 max-w-2xl text-pretty text-base leading-relaxed text-foreground/60 sm:text-lg">
            {heroDescription}
          </p>
        </div>
      </div>
    </section>
  );
}
