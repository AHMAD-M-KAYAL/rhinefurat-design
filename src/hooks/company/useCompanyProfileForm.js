import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useTranslations } from "@/providers/TranslationProvider";
import {
  getStoredUser,
  setProfileNotice,
  setStoredUser,
} from "@/lib/auth/auth-storage";

function buildCompanyPayload(values) {
  return {
    name: values.name,
    type: values.type,
    busnesis_field: values.busnesis_field,
    description: values.description,
    website: values.website || null,
    country_id: Number(values.country_id),
    city: values.city,
  };
}

export function useCompanyProfileForm({
  mode,
  locale,
  initialValues,
  formData,
  isLoading: isLoadingProp = false,
  loadError = "",
  onSubmitProfile,
}) {
  const { t } = useTranslations();
  const router = useRouter();
  const isUpdate = mode === "update";
  const redirectTimeoutRef = useRef(null);

  const resolvedFormData = formData || { countries: [], companyTypes: [] };
  const countries = resolvedFormData.countries;
  const companyTypes = resolvedFormData.companyTypes;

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
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const companyTypeValues = useMemo(
    () => new Set(companyTypes.map((type) => String(type.value))),
    [companyTypes]
  );
  const countryIds = useMemo(
    () => new Set(countries.map((country) => String(country.id))),
    [countries]
  );

  const validateWebsite = (value) => {
    if (!value) {
      return true;
    }
    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return true;
      }
    } catch (error) {
      return t("company.profile.form.errors.websiteInvalid");
    }
    return t("company.profile.form.errors.websiteInvalid");
  };

  const validateCompanyType = (value) => {
    if (!value) {
      return t("company.profile.form.errors.typeRequired");
    }
    return (
      companyTypeValues.has(String(value)) ||
      t("company.profile.form.errors.typeInvalid")
    );
  };

  const validateCountry = (value) => {
    if (!value) {
      return t("company.profile.form.errors.countryRequired");
    }
    return (
      countryIds.has(String(value)) ||
      t("company.profile.form.errors.countryInvalid")
    );
  };

  const onSubmit = async (values) => {
    setServerError("");
    setSubmitSuccess(false);

    try {
      const payload = buildCompanyPayload(values);
      if (typeof onSubmitProfile !== "function") {
        throw new Error(t("company.profile.form.errors.create"));
      }
      await onSubmitProfile(payload, { mode });

      const storedUser = getStoredUser();
      setStoredUser({
        ...(storedUser && typeof storedUser === "object" ? storedUser : {}),
        is_profile_complete: true,
      });

      setSubmitSuccess(true);
      setProfileNotice(t("auth.profile.successNotice"));
      redirectTimeoutRef.current = setTimeout(() => {
        router.replace(`/${locale}`);
      }, 1200);
    } catch (error) {
      const fallbackMessage = isUpdate
        ? t("company.profile.form.errors.update")
        : t("company.profile.form.errors.create");
      setServerError(error?.message || fallbackMessage);
    }
  };

  const errorMessage = serverError || (loadError ? t(loadError) : "");

  return {
    register,
    watch,
    setValue,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    countries,
    companyTypes,
    isLoading: isLoadingProp,
    errorMessage,
    submitSuccess,
    isUpdate,
    validateWebsite,
    validateCompanyType,
    validateCountry,
  };
}
