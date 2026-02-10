"use client";

import { useTranslations } from "@/providers/TranslationProvider";
import { BENEFITS } from "@/data/benefits";

export default function Benefits() {
  const { t } = useTranslations();

  return (
    <section className="relative overflow-hidden bg-muted text-foreground">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(57,129,65,0.04),transparent)]" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-6 py-20 sm:py-28">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-primary">
            {t("benefits.eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {t("benefits.title")}
          </h2>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {BENEFITS.map((benefit, index) => (
            <article
              key={benefit.key}
              className="benefits-fade-up group relative flex h-full flex-col items-center rounded-2xl border border-border bg-background p-6 text-center transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5"
              style={{ "--delay": `${index * 100}ms` }}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-light">
                <img
                  src={benefit.image}
                  alt=""
                  className="h-8 w-8 transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                {t(`benefits.items.${benefit.key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                {t(`benefits.items.${benefit.key}.description`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
