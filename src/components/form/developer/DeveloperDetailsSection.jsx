"use client";

export default function DeveloperDetailsSection({
  register,
  errors,
  countries,
  jobTypes,
  expertiseLevels,
}) {
  const hasExpertiseLevels =
    Array.isArray(expertiseLevels) && expertiseLevels.length > 0;

  return (
    <div className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
      <h2 className="text-lg font-semibold text-slate-900">
        Developer details
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            First name *
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("first_name", { required: "First name is required" })}
          />
          {errors.first_name && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.first_name.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Last name *
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("last_name", { required: "Last name is required" })}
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
            Job title *
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("job_title", { required: "Job title is required" })}
          />
          {errors.job_title && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.job_title.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Expertise level *
          </label>
          {hasExpertiseLevels ? (
            <select
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
              {...register("expertise_level", {
                required: "Expertise level is required",
              })}
            >
              <option value="">Select expertise level</option>
              {expertiseLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
              {...register("expertise_level", {
                required: "Expertise level is required",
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
            Country *
          </label>
          <select
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("country_id", {
              required: "Country is required",
            })}
          >
            <option value="">Select a country</option>
            {countries.map((country) => (
              <option key={country.id} value={country.id}>
                {country.name}
              </option>
            ))}
          </select>
          {errors.country_id && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.country_id.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            City *
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("city", { required: "City is required" })}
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
          Job type *
        </label>
        <select
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          {...register("job_type", { required: "Job type is required" })}
        >
          <option value="">Select a job type</option>
          {jobTypes.map((jobType) => (
            <option key={jobType.value} value={jobType.value}>
              {jobType.label}
            </option>
          ))}
        </select>
        {errors.job_type && (
          <p className="mt-2 text-xs text-rose-500">
            {errors.job_type.message}
          </p>
        )}
      </div>
    </div>
  );
}
