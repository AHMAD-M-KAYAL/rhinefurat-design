"use client";

import { useTranslations } from "@/providers/TranslationProvider";

export default function DeveloperLinksSection({ register }) {
  const { t } = useTranslations();
  return (
    <div className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
      <h2 className="text-lg font-semibold text-slate-900">
        {t("developer.profile.sections.links.title")}
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.links.github")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            placeholder={t("developer.profile.sections.links.githubPlaceholder")}
            {...register("github")}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.links.linkedin")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            placeholder={t(
              "developer.profile.sections.links.linkedinPlaceholder"
            )}
            {...register("linkedin")}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.links.portfolio")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            placeholder={t(
              "developer.profile.sections.links.portfolioPlaceholder"
            )}
            {...register("portfolio")}
          />
        </div>
      </div>
    </div>
  );
}
