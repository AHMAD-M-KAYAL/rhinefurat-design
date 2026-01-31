"use client";

import { useTranslations } from "@/providers/TranslationProvider";

export default function AuthShell({ title, titleKey, subtitle, subtitleKey, children }) {
  const { t } = useTranslations();
  const resolvedTitle = titleKey ? t(titleKey) : title;
  const resolvedSubtitle = subtitleKey ? t(subtitleKey) : subtitle;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f7f70024,_transparent_55%)]">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-4 py-12">
        <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="rounded-3xl border border-black/10 bg-white/80 p-10 shadow-[0_20px_60px_rgba(15,26,20,0.08)] backdrop-blur">
            <p className="text-sm uppercase tracking-[0.32em] text-emerald-700">
              {t("auth.shell.eyebrow")}
            </p>
            <h1 className="mt-4 text-3xl font-semibold text-emerald-950">
              {resolvedTitle}
            </h1>
            {resolvedSubtitle ? (
              <p className="mt-3 text-base text-emerald-900/70">
                {resolvedSubtitle}
              </p>
            ) : null}
            <div className="mt-6 space-y-3 text-sm text-emerald-900/80">
              <p>{t("auth.shell.bullets.0")}</p>
              <p>{t("auth.shell.bullets.1")}</p>
              <p>{t("auth.shell.bullets.2")}</p>
            </div>
          </div>
          <div className="rounded-3xl border border-black/10 bg-white p-10 shadow-[0_20px_60px_rgba(15,26,20,0.08)]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
