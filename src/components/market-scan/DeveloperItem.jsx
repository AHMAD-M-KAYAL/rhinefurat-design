"use client";

const FIELD_CLASS =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

export default function DeveloperItem({
  index,
  value,
  countries,
  expertiseLevels,
  expertises,
  technologyOptions,
  canRemove,
  onChange,
  onRemove,
}) {
  const hasSelectedExpertise = Boolean(value.expertise_id);
  const hasTechnologyOptions = technologyOptions.length > 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="inline-flex items-center rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#2f6a35]">
          Developer #{index + 1}
        </p>
        {canRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-800"
          >
            Remove
          </button>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="space-y-1 text-xs font-medium text-slate-600">
          Country
          <select
            required
            value={value.country_id}
            onChange={(event) => onChange("country_id", event.target.value)}
            className={FIELD_CLASS}
          >
            <option value="" disabled className="text-slate-900">
              Select country
            </option>
            {countries.map((item) => (
              <option key={item.id} value={item.id} className="text-slate-900">
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-600">
          Expertise
          <select
            required
            value={value.expertise_id}
            onChange={(event) => onChange("expertise_id", event.target.value)}
            className={FIELD_CLASS}
          >
            <option value="" disabled className="text-slate-900">
              Select expertise
            </option>
            {expertises.map((item) => (
              <option key={item.id} value={item.id} className="text-slate-900">
                {item.title}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-600">
          Technology
          <select
            key={`technology-${value.expertise_id || "none"}`}
            value={value.technology_id}
            onChange={(event) => onChange("technology_id", event.target.value)}
            disabled={!hasSelectedExpertise || !hasTechnologyOptions}
            className={FIELD_CLASS}
          >
            <option value="" className="text-slate-900">
              {!hasSelectedExpertise
                ? "Select expertise first"
                : hasTechnologyOptions
                  ? "Optional"
                  : "No technologies available"}
            </option>
            {technologyOptions.map((item) => (
              <option key={item.id} value={item.id} className="text-slate-900">
                {item.title}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-600">
          Expertise level
          <select
            required
            value={value.expertise_level}
            onChange={(event) => onChange("expertise_level", event.target.value)}
            className={FIELD_CLASS}
          >
            <option value="" disabled className="text-slate-900">
              Select level
            </option>
            {expertiseLevels.map((item) => (
              <option
                key={item.value}
                value={item.value}
                className="text-slate-900"
              >
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-600">
          City
          <input
            required
            type="text"
            value={value.city}
            onChange={(event) => onChange("city", event.target.value)}
            placeholder="City"
            className={FIELD_CLASS}
          />
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-600">
          Amount
          <input
            required
            min="1"
            type="number"
            value={value.amount}
            onChange={(event) => onChange("amount", event.target.value)}
            className={FIELD_CLASS}
          />
        </label>
      </div>
    </div>
  );
}
