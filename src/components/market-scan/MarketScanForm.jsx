"use client";

import DeveloperItem from "@/components/market-scan/DeveloperItem";

export default function MarketScanForm({
  comment,
  developers,
  options,
  isSubmitting,
  submitError,
  submitSuccess,
  onCommentChange,
  onDeveloperChange,
  onAddDeveloper,
  onRemoveDeveloper,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-3xl border border-[#398141]/15 bg-white/95 p-5 shadow-[0_20px_45px_rgba(15,26,20,0.12)] sm:p-6"
    >
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Market Scan Form
        </h2>
        <p className="text-sm text-slate-600">
          Fill in request details and target developer profiles.
        </p>
      </div>

      <label className="block space-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        Comment
        <textarea
          required
          rows={4}
          value={comment}
          onChange={(event) => onCommentChange(event.target.value)}
          placeholder="Describe your hiring request..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/20"
        />
      </label>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
        {developers.map((developer, index) => {
          const selectedExpertise = options.expertises.find(
            (item) => String(item.id) === String(developer.expertise_id)
          );
          const technologyOptions = selectedExpertise
            ? selectedExpertise.technologies
            : [];

          return (
            <DeveloperItem
              key={`developer-${index}`}
              index={index}
              value={developer}
              countries={options.countries}
              expertiseLevels={options.expertiseLevels}
              expertises={options.expertises}
              technologyOptions={technologyOptions}
              canRemove={developers.length > 1}
              onChange={(field, value) => onDeveloperChange(index, field, value)}
              onRemove={() => onRemoveDeveloper(index)}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onAddDeveloper}
          className="inline-flex items-center gap-2 rounded-full border border-[#398141]/25 bg-[#398141]/10 px-4 py-2 text-sm font-semibold text-[#2f6a35] transition hover:bg-[#398141]/15"
        >
          <span className="text-base">+</span> Add Developer
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-full bg-[#398141] px-8 py-3 text-sm font-semibold text-white shadow-md shadow-[#398141]/25 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>
      </div>

      {submitError ? (
        <div className="rounded-xl border border-[#f0e8a0] bg-[#fffde7] px-4 py-3 text-sm text-slate-700">
          {submitError}
        </div>
      ) : null}

      {submitSuccess ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {submitSuccess}
        </div>
      ) : null}
    </form>
  );
}
