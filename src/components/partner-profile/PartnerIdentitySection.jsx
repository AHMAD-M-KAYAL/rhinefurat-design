"use client";

import SelectListbox from "@/components/auth/SelectListbox";

export default function PartnerIdentitySection({
  register,
  errors,
  typeValue,
  entityTypes,
  setValue,
  validateEntityType,
  t,
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("partner.profile.form.fields.name")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          {...register("name", {
            required: t("partner.profile.form.errors.nameRequired"),
          })}
        />
        {errors.name && (
          <p className="mt-2 text-xs text-rose-500">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("partner.profile.form.fields.type")}
        </label>
        <>
          <input
            type="hidden"
            {...register("type", { validate: validateEntityType })}
          />
          <SelectListbox
            value={typeValue}
            options={entityTypes}
            placeholder={t("partner.profile.form.fields.selectType")}
            error={errors.type}
            onChange={(value) =>
              setValue("type", value, { shouldValidate: true })
            }
          />
        </>
        {errors.type && (
          <p className="mt-2 text-xs text-rose-500">{errors.type.message}</p>
        )}
      </div>
    </div>
  );
}

