"use client";

import { useTranslations } from "@/providers/TranslationProvider";

const FIELD_CLASS =
  "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-inner shadow-[#398141]/10 transition focus:outline-none focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/30 sm:py-4 sm:text-base";

export default function ContactForm() {
  const { t } = useTranslations();

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 overflow-hidden bg-white text-slate-900"
    >
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(57,129,65,0.12),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(247,247,0,0.16),transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(247,247,0,0.08)_50%,rgba(255,255,255,0.98)_100%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:py-20">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-700 sm:text-4xl">
              <span className="block">{t("contact.title")}</span>
              <span className="mt-3 block text-[#398141]">{t("contact.subtitle")}</span>
            </h2>

            <div className="mt-10">
              <form className="space-y-7">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-first-name"
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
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

                  <div>
                    <label
                      htmlFor="contact-last-name"
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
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

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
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

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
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

                <div>
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
                  >
                    {t("contact.labels.message")}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={7}
                    className={`${FIELD_CLASS} resize-none`}
                  />
                </div>

                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    className="w-full rounded-full bg-[#398141] px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#398141]/90 sm:w-auto sm:text-base"
                  >
                    {t("contact.cta")}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <aside className="text-center lg:pt-6">
            <div className="mx-auto h-32 w-32 overflow-hidden rounded-full border border-slate-200 bg-white shadow-lg shadow-[#398141]/15 sm:h-36 sm:w-36">
              <img
                src="/images/contact-avatar.svg"
                alt={t("contact.profileName")}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <h3 className="mt-6 text-lg font-semibold text-slate-900 sm:text-xl">
              {t("contact.profileName")}
            </h3>
            <p className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-600">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f7f700]/35">
                <span className="h-3 w-3 rounded-full bg-[#398141]" />
              </span>
              {t("contact.profileRole")}
            </p>
            <p className="mt-8 text-base font-semibold text-slate-700 sm:mt-10 sm:text-lg">
              "{t("contact.profileQuote")}"
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
