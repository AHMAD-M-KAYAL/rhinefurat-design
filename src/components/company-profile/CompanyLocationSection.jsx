"use client";

import SelectListbox from "@/components/auth/SelectListbox";

export default function CompanyLocationSection({
  register,
  errors,
  countries,
  countryValue,
  setValue,
  validateCountry,
  t,
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("company.profile.form.fields.country")}
        </label>
        <>
          <input
            type="hidden"
            {...register("country_id", { validate: validateCountry })}
          />
          <SelectListbox
            value={countryValue}
            options={countries.map((country) => ({
              value: country.id,
              label: country.name,
            }))}
            placeholder={t("company.profile.form.fields.selectCountry")}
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
          {t("company.profile.form.fields.city")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          {...register("city", {
            required: t("company.profile.form.errors.cityRequired"),
          })}
        />
        {errors.city && (
          <p className="mt-2 text-xs text-rose-500">{errors.city.message}</p>
        )}
      </div>
    </div>
  );
}

