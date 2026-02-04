"use client";

export default function CompanyBusinessSection({
  register,
  errors,
  validateWebsite,
  t,
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("company.profile.form.fields.businessField")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          {...register("busnesis_field", {
            required: t("company.profile.form.errors.businessFieldRequired"),
          })}
        />
        {errors.busnesis_field && (
          <p className="mt-2 text-xs text-rose-500">
            {errors.busnesis_field.message}
          </p>
        )}
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("company.profile.form.fields.website")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          type="url"
          placeholder={t("company.profile.form.fields.websitePlaceholder")}
          {...register("website", {
            validate: validateWebsite,
          })}
        />
        {errors.website && (
          <p className="mt-2 text-xs text-rose-500">{errors.website.message}</p>
        )}
      </div>
    </div>
  );
}
