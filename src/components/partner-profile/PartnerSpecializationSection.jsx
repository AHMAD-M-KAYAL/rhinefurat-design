"use client";

export default function PartnerSpecializationSection({ register, errors, t }) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">
        {t("partner.profile.form.fields.specialization")}
      </label>
      <input
        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
        {...register("specialization", {
          setValueAs: (value) =>
            typeof value === "string" ? value.trim() : value,
          validate: (value) =>
            (typeof value === "string" && value.trim().length > 0) ||
            t("partner.profile.form.errors.specializationRequired"),
        })}
      />
      {errors.specialization && (
        <p className="mt-2 text-xs text-rose-500">
          {errors.specialization.message}
        </p>
      )}
    </div>
  );
}
