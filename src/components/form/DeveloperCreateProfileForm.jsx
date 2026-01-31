"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import useDeveloperProfileFormData from "@/hooks/useDeveloperProfileFormData";
import { createDeveloperProfile } from "@/api-client/developer-profile";
import DeveloperDetailsSection from "./developer/DeveloperDetailsSection";
import DeveloperDocumentsSection from "./developer/DeveloperDocumentsSection";
import DeveloperLinksSection from "./developer/DeveloperLinksSection";
import DeveloperExpertiseSection from "./developer/DeveloperExpertiseSection";

function resolveLocale(params) {
  return typeof params?.locale === "string" && isSupportedLocale(params.locale)
    ? params.locale
    : defaultLocale;
}

export default function DeveloperCreateProfileForm() {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params);
  const {
    countries,
    jobTypes,
    expertiseLevels,
    expertises,
    isLoading,
    error: loadError,
  } = useDeveloperProfileFormData(locale);
  const [selectedExpertiseIds, setSelectedExpertiseIds] = useState([]);
  const [selectedTechnologies, setSelectedTechnologies] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
  });

  const toggleExpertise = (expertiseId) => {
    setSelectedExpertiseIds((prev) => {
      if (prev.includes(expertiseId)) {
        return prev.filter((id) => id !== expertiseId);
      }
      return [...prev, expertiseId];
    });

    setSelectedTechnologies((prev) => {
      if (!prev[expertiseId]) {
        return prev;
      }
      const next = { ...prev };
      delete next[expertiseId];
      return next;
    });
  };

  const toggleTechnology = (expertiseId, techId) => {
    setSelectedTechnologies((prev) => {
      const current = new Set(prev[expertiseId] || []);
      if (current.has(techId)) {
        current.delete(techId);
      } else {
        current.add(techId);
      }
      return {
        ...prev,
        [expertiseId]: Array.from(current),
      };
    });
  };

  const onSubmit = async (values) => {
    setServerError("");
    setSubmitSuccess(false);

    try {
      await createDeveloperProfile({
        values,
        selectedExpertiseIds,
        selectedTechnologies,
        locale,
      });
      setSubmitSuccess(true);
      router.replace(`/${locale}`);
    } catch (error) {
      setServerError(error?.message || "Profile creation failed.");
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-[#398141]/15 bg-[#398141]/10 px-5 py-4 text-sm text-[#2f6a35]">
        Loading profile form...
      </div>
    );
  }

  const errorMessage = serverError || loadError;

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <DeveloperDetailsSection
        register={register}
        errors={errors}
        countries={countries}
        jobTypes={jobTypes}
        expertiseLevels={expertiseLevels}
      />
      <DeveloperDocumentsSection register={register} errors={errors} />
      <DeveloperLinksSection register={register} />
      <DeveloperExpertiseSection
        expertises={expertises}
        selectedExpertiseIds={selectedExpertiseIds}
        selectedTechnologies={selectedTechnologies}
        onToggleExpertise={toggleExpertise}
        onToggleTechnology={toggleTechnology}
      />

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 shadow-sm">
          {errorMessage}
        </div>
      )}

      {submitSuccess && (
        <div className="rounded-2xl border border-[#398141]/20 bg-[#398141]/10 px-4 py-3 text-xs text-[#2f6a35] shadow-sm">
          Profile created successfully.
        </div>
      )}

      <button
        className="w-full rounded-2xl bg-[#398141] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
