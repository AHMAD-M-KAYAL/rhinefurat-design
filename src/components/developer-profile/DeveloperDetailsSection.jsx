"use client";

import { useTranslations } from "@/providers/TranslationProvider";
import SelectListbox from "@/components/auth/SelectListbox";

export default function DeveloperDetailsSection({
  register,
  watch,
  setValue,
  errors,
  countries,
  jobTypes,
  expertiseLevels,
}) {
  const { t } = useTranslations();
  const hasExpertiseLevels =
    Array.isArray(expertiseLevels) && expertiseLevels.length > 0;
  const expertiseValue = watch ? watch("expertise_level") : "";
  const countryValue = watch ? watch("country_id") : "";
  const jobTypeValue = watch ? watch("job_type") : "";

  return (
    <div className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
      <h2 className="text-lg font-semibold text-slate-900">
        {t("developer.profile.sections.details.title")}
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.details.firstName")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("first_name", {
              required: t(
                "developer.profile.sections.details.errors.firstNameRequired"
              ),
            })}
          />
          {errors.first_name && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.first_name.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.details.lastName")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("last_name", {
              required: t(
                "developer.profile.sections.details.errors.lastNameRequired"
              ),
            })}
          />
          {errors.last_name && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.last_name.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.details.jobTitle")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("job_title", {
              required: t(
                "developer.profile.sections.details.errors.jobTitleRequired"
              ),
            })}
          />
          {errors.job_title && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.job_title.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.details.expertiseLevel")}
          </label>
          {hasExpertiseLevels ? (
            <>
              <input
                type="hidden"
                {...register("expertise_level", {
                  required: t(
                    "developer.profile.sections.details.errors.expertiseLevelRequired"
                  ),
                })}
              />
              <SelectListbox
                value={expertiseValue}
                options={expertiseLevels}
                placeholder={t(
                  "developer.profile.sections.details.selectExpertiseLevel"
                )}
                error={errors.expertise_level}
                onChange={(value) =>
                  setValue("expertise_level", value, { shouldValidate: true })
                }
              />
            </>
          ) : (
            <input
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
              {...register("expertise_level", {
                required: t(
                  "developer.profile.sections.details.errors.expertiseLevelRequired"
                ),
              })}
            />
          )}
          {errors.expertise_level && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.expertise_level.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.details.country")}
          </label>
          <>
            <input
              type="hidden"
              {...register("country_id", {
                required: t(
                  "developer.profile.sections.details.errors.countryRequired"
                ),
              })}
            />
            <SelectListbox
              value={countryValue}
              options={countries.map((country) => ({
                value: country.id,
                label: country.name,
              }))}
              placeholder={t("developer.profile.sections.details.selectCountry")}
              error={errors.country_id}
              onChange={(value) =>
                setValue("country_id", value, { shouldValidate: true })
              }
            />
          </>
          {errors.country_id && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.country_id.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("developer.profile.sections.details.city")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("city", {
              required: t(
                "developer.profile.sections.details.errors.cityRequired"
              ),
            })}
          />
          {errors.city && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.city.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("developer.profile.sections.details.jobType")}
        </label>
        <>
          <input
            type="hidden"
            {...register("job_type", {
              required: t(
                "developer.profile.sections.details.errors.jobTypeRequired"
              ),
            })}
          />
          <SelectListbox
            value={jobTypeValue}
            options={jobTypes}
            placeholder={t("developer.profile.sections.details.selectJobType")}
            error={errors.job_type}
            onChange={(value) =>
              setValue("job_type", value, { shouldValidate: true })
            }
          />
        </>
        {errors.job_type && (
          <p className="mt-2 text-xs text-rose-500">
            {errors.job_type.message}
          </p>
        )}
      </div>
    </div>
  );
}

