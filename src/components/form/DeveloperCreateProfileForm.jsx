"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import useDeveloperProfileFormData from "@/hooks/useDeveloperProfileFormData";
import {
  createDeveloperProfile,
  updateDeveloperProfile,
} from "@/api-client/developer-profile";
import { setProfileNotice } from "@/lib/auth/auth-storage";
import { useTranslations } from "@/providers/TranslationProvider";
import DeveloperDetailsSection from "./developer/DeveloperDetailsSection";
import DeveloperDocumentsSection from "./developer/DeveloperDocumentsSection";
import DeveloperLinksSection from "./developer/DeveloperLinksSection";
import DeveloperExpertiseSection from "./developer/DeveloperExpertiseSection";

function resolveLocale(params) {
  return typeof params?.locale === "string" && isSupportedLocale(params.locale)
    ? params.locale
    : defaultLocale;
}

export default function DeveloperCreateProfileForm({
  mode = "create",
  initialValues,
  initialExpertiseIds,
  initialTechnologies,
  existingCvUrl,
  isCvRequired,
}) {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params);
  const { t } = useTranslations();
  const isUpdate = mode === "update";
  const cvRequired =
    typeof isCvRequired === "boolean" ? isCvRequired : !isUpdate;
  const {
    countries,
    jobTypes,
    expertiseLevels,
    expertises,
    isLoading,
    error: loadError,
  } = useDeveloperProfileFormData(locale);
  const [selectedExpertiseIds, setSelectedExpertiseIds] = useState(() =>
    Array.isArray(initialExpertiseIds) ? initialExpertiseIds : []
  );
  const [selectedTechnologies, setSelectedTechnologies] = useState(() =>
    initialTechnologies && typeof initialTechnologies === "object"
      ? initialTechnologies
      : {}
  );
  const [serverError, setServerError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: initialValues || {},
  });

  useEffect(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  useEffect(() => {
    if (initialExpertiseIds === undefined && initialTechnologies === undefined) {
      return;
    }

    const hasExpertises =
      Array.isArray(expertises) && expertises.length > 0;
    const expertiseIdMap = new Map(
      (expertises || []).map((expertise) => [
        String(expertise.id),
        expertise.id,
      ])
    );

    if (Array.isArray(initialExpertiseIds)) {
      const normalizedExpertiseIds = initialExpertiseIds
        .map((id) =>
          hasExpertises ? expertiseIdMap.get(String(id)) ?? id : id
        )
        .filter(
          (id, index, arr) =>
            arr.findIndex((value) => String(value) === String(id)) === index
        );
      setSelectedExpertiseIds(normalizedExpertiseIds);
    }

    if (initialTechnologies && typeof initialTechnologies === "object") {
      const normalizedTechnologies = {};
      Object.entries(initialTechnologies).forEach(([key, techIds]) => {
        const mappedKey = hasExpertises
          ? expertiseIdMap.get(String(key)) ?? key
          : key;
        normalizedTechnologies[mappedKey] = Array.isArray(techIds)
          ? techIds
          : [];
      });
      setSelectedTechnologies(normalizedTechnologies);
    }
  }, [expertises, initialExpertiseIds, initialTechnologies]);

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
      const submitProfile = isUpdate
        ? updateDeveloperProfile
        : createDeveloperProfile;

      await submitProfile({
        values,
        selectedExpertiseIds,
        selectedTechnologies,
        locale,
      });
      setSubmitSuccess(true);
      setProfileNotice(t("auth.profile.successNotice"));
      router.replace(`/${locale}`);
    } catch (error) {
      const fallbackMessage = isUpdate
        ? t("developer.profile.form.errors.update")
        : t("developer.profile.form.errors.create");
      setServerError(
        error?.message || fallbackMessage
      );
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-[#398141]/15 bg-[#398141]/10 px-5 py-4 text-sm text-[#2f6a35]">
        {t("developer.profile.form.loading")}
      </div>
    );
  }

  const errorMessage = serverError || (loadError ? t(loadError) : "");

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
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
          {isUpdate
            ? t("developer.profile.form.successUpdate")
            : t("developer.profile.form.successCreate")}
        </div>
      )}

      <button
        className="w-full rounded-2xl bg-[#398141] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("developer.profile.form.submit.saving")
          : isUpdate
          ? t("developer.profile.form.submit.update")
          : t("developer.profile.form.submit.create")}
      </button>
    </form>
  );
}
