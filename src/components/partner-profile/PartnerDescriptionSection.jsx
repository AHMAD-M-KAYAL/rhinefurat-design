"use client";

export default function PartnerDescriptionSection({ register, errors, t }) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">
        {t("partner.profile.form.fields.description")}
      </label>
      <textarea
        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
        rows={4}
        {...register("description", {
          required: t("partner.profile.form.errors.descriptionRequired"),
        })}
      />
      {errors.description && (
        <p className="mt-2 text-xs text-rose-500">
          {errors.description.message}
        </p>
      )}
    </div>
  );
}
