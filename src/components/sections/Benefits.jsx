"use client";

import { useTranslations } from "@/providers/TranslationProvider";
import { BENEFITS } from "@/data/benefits";

export default function Benefits() {
  const { t } = useTranslations();

  return (
    <section className="relative overflow-hidden bg-white text-slate-900">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(57,129,65,0.14),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(247,247,0,0.16),transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(247,247,0,0.08)_55%,rgba(255,255,255,0.98)_100%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:py-20">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#398141]">
            {t("benefits.eyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {t("benefits.title")}
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {BENEFITS.map((benefit, index) => (
            <article
              key={benefit.key}
              className="benefits-fade-up group relative flex h-full flex-col items-center rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg shadow-[#398141]/10 transition-transform duration-300 hover:-translate-y-1"
              style={{ "--delay": `${index * 120}ms` }}
            >
              <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-[#f7f700]/30 shadow-inner shadow-[#398141]/10">
                <img
                  src={benefit.image}
                  alt=""
                  className="h-10 w-10 transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">
                {t(`benefits.items.${benefit.key}.title`)}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {t(`benefits.items.${benefit.key}.description`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
