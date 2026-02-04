"use client";

import { useProfileForm } from "@/hooks/developer/useProfileForm";
import DeveloperDetailsSection from "./DeveloperDetailsSection";
import DeveloperDocumentsSection from "./DeveloperDocumentsSection";
import DeveloperLinksSection from "./DeveloperLinksSection";
import DeveloperExpertiseSection from "./DeveloperExpertiseSection";

export default function ProfileForm(props) {
  const { existingCvUrl } = props;
  const {
    register,
    watch,
    setValue,
    errors,
    isSubmitting,
    isLoading,
    countries,
    jobTypes,
    expertiseLevels,
    expertises,
    selectedExpertiseIds,
    selectedTechnologies,
    onToggleExpertise,
    onToggleTechnology,
    submitHandler,
    cvRequired,
    errorMessage,
    submitSuccess,
    submitLabel,
    successMessage,
    loadingMessage,
  } = useProfileForm(props);

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-[#398141]/15 bg-[#398141]/10 px-5 py-4 text-sm text-[#2f6a35]">
        {loadingMessage}
      </div>
    );
  }

  return (
    <form className="space-y-6" onSubmit={submitHandler}>
      <DeveloperDetailsSection
        register={register}
        watch={watch}
        setValue={setValue}
        errors={errors}
        countries={countries}
        jobTypes={jobTypes}
        expertiseLevels={expertiseLevels}
      />
      <DeveloperDocumentsSection
        register={register}
        errors={errors}
        isRequired={cvRequired}
        existingCvUrl={existingCvUrl}
      />
      <DeveloperLinksSection register={register} />
      <DeveloperExpertiseSection
        expertises={expertises}
        selectedExpertiseIds={selectedExpertiseIds}
        selectedTechnologies={selectedTechnologies}
        onToggleExpertise={onToggleExpertise}
        onToggleTechnology={onToggleTechnology}
      />

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 shadow-sm">
          {errorMessage}
        </div>
      )}

      {submitSuccess && (
        <div className="rounded-2xl border border-[#398141]/20 bg-[#398141]/10 px-4 py-3 text-xs text-[#2f6a35] shadow-sm">
          {successMessage}
        </div>
      )}

      <button
        className="w-full rounded-2xl bg-[#398141] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {submitLabel}
      </button>
    </form>
  );
}
