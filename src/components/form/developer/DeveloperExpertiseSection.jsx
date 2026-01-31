"use client";

import { normalizeTechnology } from "@/lib/developer/profile-utils";
import { useTranslations } from "@/providers/TranslationProvider";

export default function DeveloperExpertiseSection({
  expertises,
  selectedExpertiseIds,
  selectedTechnologies,
  onToggleExpertise,
  onToggleTechnology,
}) {
  const { t } = useTranslations();
  return (
    <div className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
      <h2 className="text-lg font-semibold text-slate-900">
        {t("developer.profile.sections.expertise.title")}
      </h2>

      {expertises.length === 0 ? (
        <div className="rounded-2xl border border-[#398141]/15 bg-[#398141]/10 px-4 py-3 text-xs text-[#2f6a35]">
          {t("developer.profile.sections.expertise.empty")}
        </div>
      ) : (
        <div className="space-y-4">
          {expertises.map((expertise) => {
            const isSelected = selectedExpertiseIds.includes(expertise.id);
            const technologiesSource = Array.isArray(expertise.technology)
              ? expertise.technology
              : Array.isArray(expertise.technologies)
              ? expertise.technologies
              : [];
            const technologies = technologiesSource
              .map(normalizeTechnology)
              .filter((tech) => tech.id !== null && tech.title);

            return (
              <div
                key={expertise.id}
                className="rounded-2xl border border-[#398141]/10 bg-[#398141]/5 px-4 py-3"
              >
                <label className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleExpertise(expertise.id)}
                  />
                  {expertise.title}
                </label>

                {isSelected && (
                  <div className="mt-3 space-y-2">
                    {technologies.length === 0 ? (
                      <p className="text-xs text-slate-600">
                        {t("developer.profile.sections.expertise.noTech")}
                      </p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {technologies.map((tech) => {
                          const selected =
                            selectedTechnologies[expertise.id]?.includes(
                              tech.id
                            ) ?? false;
                          return (
                            <label
                              key={tech.id}
                              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm"
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() =>
                                  onToggleTechnology(expertise.id, tech.id)
                                }
                              />
                              {tech.title}
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
