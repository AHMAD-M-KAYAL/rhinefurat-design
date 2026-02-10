"use client";

import { useTranslations } from "@/providers/TranslationProvider";

export default function AuthShell({ title, titleKey, subtitle, subtitleKey, children }) {
  const { t } = useTranslations();
  const resolvedTitle = titleKey ? t(titleKey) : title;
  const resolvedSubtitle = subtitleKey ? t(subtitleKey) : subtitle;

  return (
    <div className="min-h-screen bg-muted">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6 py-12">
        <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="rounded-2xl border border-border bg-background p-8 lg:p-10">
            <p className="text-xs font-medium uppercase tracking-widest text-primary">
              {t("auth.shell.eyebrow")}
            </p>
            <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
              {resolvedTitle}
            </h1>
            {resolvedSubtitle ? (
              <p className="mt-3 text-base text-foreground/60">
                {resolvedSubtitle}
              </p>
            ) : null}
            <div className="mt-6 space-y-3 text-sm text-foreground/60">
              <p>{t("auth.shell.bullets.0")}</p>
              <p>{t("auth.shell.bullets.1")}</p>
              <p>{t("auth.shell.bullets.2")}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background p-8 lg:p-10">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
