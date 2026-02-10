"use client";

import { useTranslations } from "@/providers/TranslationProvider";

const FIELD_CLASS =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground transition focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-foreground/40";

export default function ContactForm() {
  const { t } = useTranslations();

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 overflow-hidden bg-background text-foreground"
    >
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(57,129,65,0.04),transparent)]" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-6 py-20 sm:py-28">
        <div className="grid items-start gap-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              <span className="block text-balance">{t("contact.title")}</span>
              <span className="mt-2 block text-primary">{t("contact.subtitle")}</span>
            </h2>

            <div className="mt-10">
              <form className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-first-name"
                      className="text-sm font-medium text-foreground/70"
                    >
                      {t("contact.labels.firstName")}
                    </label>
                    <input
                      id="contact-first-name"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-last-name"
                      className="text-sm font-medium text-foreground/70"
                    >
                      {t("contact.labels.lastName")}
                    </label>
                    <input
                      id="contact-last-name"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-foreground/70"
                    >
                      {t("contact.labels.email")}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-phone"
                      className="text-sm font-medium text-foreground/70"
                    >
                      {t("contact.labels.phone")}
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-foreground/70"
                  >
                    {t("contact.labels.message")}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    className={`${FIELD_CLASS} resize-none`}
                  />
                </div>

                <div>
                  <button
                    type="button"
                    className="rounded-lg bg-primary px-8 py-3 text-sm font-medium text-white transition hover:bg-primary-dark"
                  >
                    {t("contact.cta")}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <aside className="flex flex-col items-center text-center lg:sticky lg:top-28 lg:pt-8">
            <div className="mx-auto h-28 w-28 overflow-hidden rounded-2xl border border-border bg-muted sm:h-32 sm:w-32">
              <img
                src="/images/contact-avatar.svg"
                alt={t("contact.profileName")}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-foreground">
              {t("contact.profileName")}
            </h3>
            <p className="mt-1.5 flex items-center justify-center gap-2 text-sm text-foreground/60">
              <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
              {t("contact.profileRole")}
            </p>
            <blockquote className="mt-8 max-w-xs text-base font-medium leading-relaxed text-foreground/70 italic">
              {'"'}{t("contact.profileQuote")}{'"'}
            </blockquote>
          </aside>
        </div>
      </div>
    </section>
  );
}
