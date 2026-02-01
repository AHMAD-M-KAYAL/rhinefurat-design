"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  createCompanyProfile,
  updateCompanyProfile,
} from "@/api-client/company-profile";
import useCompanyProfileFormData from "@/hooks/useCompanyProfileFormData";
import {
  getStoredUser,
  setStoredUser,
  setProfileNotice,
} from "@/lib/auth/auth-storage";
import { useTranslations } from "@/providers/TranslationProvider";
import SelectListbox from "@/components/form/SelectListbox";

function resolveLocale(params) {
  return typeof params?.locale === "string" && isSupportedLocale(params.locale)
    ? params.locale
    : defaultLocale;
}

export default function CompanyCreateProfileForm({
  mode = "create",
  initialValues,
}) {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params);
  const { t } = useTranslations();
  const isUpdate = mode === "update";
  const {
    countries,
    companyTypes,
    isLoading,
    error: loadError,
  } = useCompanyProfileFormData(locale);
  const [serverError, setServerError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const redirectTimeoutRef = useRef(null);

  const companyTypeValues = useMemo(
    () => new Set(companyTypes.map((type) => String(type.value))),
    [companyTypes]
  );
  const countryIds = useMemo(
    () => new Set(countries.map((country) => String(country.id))),
    [countries]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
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
      const submitProfile = isUpdate
        ? updateCompanyProfile
        : createCompanyProfile;
      await submitProfile({ values, locale });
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
      setServerError(
        error?.message ||
          t(
            isUpdate
              ? "company.profile.form.errors.update"
              : "company.profile.form.errors.create"
          )
      );
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-[#398141]/15 bg-[#398141]/10 px-5 py-4 text-sm text-[#2f6a35]">
        {t("company.profile.form.loading")}
      </div>
    );
  }

  const errorMessage = serverError || (loadError ? t(loadError) : "");

  const typeValue = watch("type");
  const countryValue = watch("country_id");

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("company.profile.form.fields.name")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("name", {
              required: t("company.profile.form.errors.nameRequired"),
            })}
          />
          {errors.name && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("company.profile.form.fields.type")}
          </label>
          <>
            <input
              type="hidden"
              {...register("type", { validate: validateCompanyType })}
            />
            <SelectListbox
              value={typeValue}
              options={companyTypes}
              placeholder={t("company.profile.form.fields.selectType")}
              error={errors.type}
              onChange={(value) =>
                setValue("type", value, { shouldValidate: true })
              }
            />
          </>
          {errors.type && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.type.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("company.profile.form.fields.businessField")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("busnesis_field", {
              required: t("company.profile.form.errors.businessFieldRequired"),
            })}
          />
          {errors.busnesis_field && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.busnesis_field.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("company.profile.form.fields.website")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            type="url"
            placeholder={t("company.profile.form.fields.websitePlaceholder")}
            {...register("website", {
              validate: validateWebsite,
            })}
          />
          {errors.website && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.website.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("company.profile.form.fields.description")}
        </label>
        <textarea
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          rows={4}
          {...register("description", {
            required: t("company.profile.form.errors.descriptionRequired"),
          })}
        />
        {errors.description && (
          <p className="mt-2 text-xs text-rose-500">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("company.profile.form.fields.country")}
          </label>
          <>
            <input
              type="hidden"
              {...register("country_id", { validate: validateCountry })}
            />
            <SelectListbox
              value={countryValue}
              options={countries.map((country) => ({
                value: country.id,
                label: country.name,
              }))}
              placeholder={t("company.profile.form.fields.selectCountry")}
              error={errors.country_id}
              onChange={(value) =>
                setValue("country_id", value, { shouldValidate: true })
              }
            />
          </>
          {errors.country_id && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.country_id.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("company.profile.form.fields.city")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("city", {
              required: t("company.profile.form.errors.cityRequired"),
            })}
          />
          {errors.city && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.city.message}
            </p>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 shadow-sm">
          {errorMessage}
        </div>
      )}

      {submitSuccess && (
        <div className="rounded-2xl border border-[#398141]/20 bg-[#398141]/10 px-4 py-3 text-xs text-[#2f6a35] shadow-sm">
          {isUpdate
            ? t("company.profile.form.successUpdate")
            : t("company.profile.form.successCreate")}
        </div>
      )}

      <button
        className="w-full rounded-2xl bg-[#398141] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("company.profile.form.submit.saving")
          : isUpdate
          ? t("company.profile.form.submit.update")
          : t("company.profile.form.submit.create")}
      </button>
    </form>
  );
}
