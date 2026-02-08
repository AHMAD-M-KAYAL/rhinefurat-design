import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  getStoredUser,
  setProfileNotice,
  setStoredUser,
} from "@/lib/auth/auth-storage";
import { useTranslations } from "@/providers/TranslationProvider";
import { buildExpertisesPayload } from "@/lib/developer/profile-utils";

function resolveLocale(params) {
  return typeof params?.locale === "string" && isSupportedLocale(params.locale)
    ? params.locale
    : defaultLocale;
}

function buildDeveloperProfileFormData(
  values,
  selectedExpertiseIds,
  selectedTechnologies
) {
  const expertisesPayload = buildExpertisesPayload(
    selectedExpertiseIds,
    selectedTechnologies
  );

  const formData = new FormData();
  formData.append("first_name", values.first_name ?? "");
  formData.append("last_name", values.last_name ?? "");
  formData.append("job_title", values.job_title ?? "");
  formData.append("expertise_level", values.expertise_level ?? "");
  formData.append("country_id", values.country_id ?? "");
  formData.append("city", values.city ?? "");
  formData.append("job_type", values.job_type ?? "");
  formData.append("github", values.github || "");
  formData.append("linkedin", values.linkedin || "");
  formData.append("portfolio", values.portfolio || "");
  expertisesPayload.forEach((expertise, index) => {
    if (expertise?.expertise_id === undefined || expertise?.expertise_id === null) {
      return;
    }
    formData.append(
      `expertises[${index}][expertise_id]`,
      String(expertise.expertise_id)
    );
    if (Array.isArray(expertise.technologies)) {
      expertise.technologies.forEach((techId) => {
        if (techId === undefined || techId === null || techId === "") {
          return;
        }
        formData.append(`expertises[${index}][technologies][]`, String(techId));
      });
    }
  });

  const cvFile = values.cv?.[0];
  if (cvFile) {
    formData.append("pdf", cvFile);
  }

  return formData;
}

export function useProfileForm({
  mode = "create",
  initialValues,
  initialExpertiseIds,
  initialTechnologies,
  isCvRequired,
  formData,
  isLoading: isLoadingProp = false,
  loadError = "",
  onSubmitProfile,
}) {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params);
  const { t } = useTranslations();
  const isUpdate = mode === "update";
  const cvRequired =
    typeof isCvRequired === "boolean" ? isCvRequired : !isUpdate;

  const resolvedFormData = formData || {
    countries: [],
    jobTypes: [],
    expertiseLevels: [],
    expertises: [],
  };

  const countries = resolvedFormData.countries;
  const jobTypes = resolvedFormData.jobTypes;
  const expertiseLevels = resolvedFormData.expertiseLevels;
  const expertises = resolvedFormData.expertises;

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
      const formDataPayload = buildDeveloperProfileFormData(
        values,
        selectedExpertiseIds,
        selectedTechnologies
      );
      if (typeof onSubmitProfile !== "function") {
        throw new Error(t("developer.profile.form.errors.create"));
      }
      await onSubmitProfile(formDataPayload, { mode });

      const storedUser = getStoredUser();
      setStoredUser({
        ...(storedUser && typeof storedUser === "object" ? storedUser : {}),
        is_profile_complete: true,
      });

      setSubmitSuccess(true);
      setProfileNotice(t("auth.profile.successNotice"));
      router.replace(`/${locale}`);
    } catch (error) {
      const fallbackMessage = isUpdate
        ? t("developer.profile.form.errors.update")
        : t("developer.profile.form.errors.create");
      setServerError(error?.message || fallbackMessage);
    }
  };

  const submitHandler = handleSubmit(onSubmit);
  const errorMessage = serverError || (loadError ? t(loadError) : "");
  const submitLabel = isSubmitting
    ? t("developer.profile.form.submit.saving")
    : isUpdate
    ? t("developer.profile.form.submit.update")
    : t("developer.profile.form.submit.create");
  const successMessage = isUpdate
    ? t("developer.profile.form.successUpdate")
    : t("developer.profile.form.successCreate");

  return {
    register,
    watch,
    setValue,
    errors,
    isSubmitting,
    isLoading: isLoadingProp,
    countries,
    jobTypes,
    expertiseLevels,
    expertises,
    selectedExpertiseIds,
    selectedTechnologies,
    onToggleExpertise: toggleExpertise,
    onToggleTechnology: toggleTechnology,
    submitHandler,
    cvRequired,
    errorMessage,
    submitSuccess,
    submitLabel,
    successMessage,
    loadingMessage: t("developer.profile.form.loading"),
  };
}
