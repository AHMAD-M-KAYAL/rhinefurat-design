"use client";

export default function DeveloperDocumentsSection({ register, errors }) {
  return (
    <div className="space-y-4 rounded-3xl border border-[#398141]/12 bg-white/90 p-6 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
      <h2 className="text-lg font-semibold text-slate-900">Documents</h2>
      <div>
        <label className="text-sm font-semibold text-slate-700">
          CV (PDF only) *
        </label>
        <input
          className="mt-2 block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm file:mr-4 file:rounded-xl file:border-0 file:bg-[#398141]/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#2f6a35] hover:file:bg-[#398141]/20"
          type="file"
          accept="application/pdf"
          {...register("cv", {
            required: "CV is required",
            validate: (files) => {
              const file = files?.[0];
              if (!file) {
                return "CV is required";
              }
              const isPdf =
                file.type === "application/pdf" ||
                file.name?.toLowerCase().endsWith(".pdf");
              return isPdf || "Only PDF files are allowed";
            },
          })}
        />
        {errors.cv && (
          <p className="mt-2 text-xs text-rose-600">{errors.cv.message}</p>
        )}
      </div>
    </div>
  );
}
