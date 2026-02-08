"use client";

const FIELD_CLASS =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition focus:border-[#398141] focus:outline-none focus:ring-2 focus:ring-[#398141]/25";

export default function AppointmentForm({
  durationOptions = [],
  comment = "",
  date = "",
  duration = "",
  isSubmitting = false,
  submitError = "",
  submitSuccess = "",
  onCommentChange,
  onDateChange,
  onDurationChange,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm sm:p-7"
    >
      <div>
        <label
          htmlFor="appointment-comment"
          className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
        >
          Comment
        </label>
        <textarea
          id="appointment-comment"
          rows={5}
          required
          value={comment}
          onChange={(event) => onCommentChange(event.target.value)}
          className={`${FIELD_CLASS} mt-2 resize-none`}
          placeholder="Write your appointment note..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="appointment-date"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
          >
            Date
          </label>
          <input
            id="appointment-date"
            type="date"
            required
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
            className={`${FIELD_CLASS} mt-2`}
          />
        </div>

        <div>
          <label
            htmlFor="appointment-duration"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
          >
            Duration
          </label>
          <select
            id="appointment-duration"
            required
            className={`${FIELD_CLASS} mt-2`}
            value={duration}
            onChange={(event) => onDurationChange(event.target.value)}
          >
            <option value="" disabled>
              Select duration
            </option>
            {durationOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-full bg-[#398141] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#398141]/20 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : "Save Appointment"}
      </button>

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
