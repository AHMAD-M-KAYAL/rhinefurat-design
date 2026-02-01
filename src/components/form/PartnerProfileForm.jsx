"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import {
  createPartnerProfile,
  updatePartnerProfile,
} from "@/api-client/partner-profile";
import usePartnerProfileFormData from "@/hooks/usePartnerProfileFormData";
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

export default function PartnerProfileForm({
  mode = "create",
  initialValues,
}) {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params);
  const { t } = useTranslations();
  const isUpdate = mode === "update";
  const { entityTypes, isLoading, error: loadError } =
    usePartnerProfileFormData(locale);
  const [serverError, setServerError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const redirectTimeoutRef = useRef(null);

  const entityTypeValues = useMemo(
    () => new Set(entityTypes.map((type) => String(type.value))),
    [entityTypes]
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

  const validateEntityType = (value) => {
    if (!value) {
      return t("partner.profile.form.errors.typeRequired");
    }
    return (
      entityTypeValues.has(String(value)) ||
      t("partner.profile.form.errors.typeInvalid")
    );
  };

  const onSubmit = async (values) => {
    setServerError("");
    setSubmitSuccess(false);

    try {
      const submitProfile = isUpdate
        ? updatePartnerProfile
        : createPartnerProfile;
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
              ? "partner.profile.form.errors.update"
              : "partner.profile.form.errors.create"
          )
      );
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-[#398141]/15 bg-[#398141]/10 px-5 py-4 text-sm text-[#2f6a35]">
        {t("partner.profile.form.loading")}
      </div>
    );
  }

  const errorMessage = serverError || (loadError ? t(loadError) : "");

  const typeValue = watch("type");

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            {t("partner.profile.form.fields.name")}
          </label>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
            {...register("name", {
              required: t("partner.profile.form.errors.nameRequired"),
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
            {t("partner.profile.form.fields.type")}
          </label>
          <>
            <input
              type="hidden"
              {...register("type", { validate: validateEntityType })}
            />
            <SelectListbox
              value={typeValue}
              options={entityTypes}
              placeholder={t("partner.profile.form.fields.selectType")}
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

      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("partner.profile.form.fields.description")}
        </label>
        <textarea
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          rows={4}
          {...register("description", {
            required: t("partner.profile.form.errors.descriptionRequired"),
          })}
        />
        {errors.description && (
          <p className="mt-2 text-xs text-rose-500">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          {t("partner.profile.form.fields.specialization")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#398141] focus:ring-2 focus:ring-[#398141]/15"
          {...register("specialization", {
            required: t("partner.profile.form.errors.specializationRequired"),
          })}
        />
        {errors.specialization && (
          <p className="mt-2 text-xs text-rose-500">
            {errors.specialization.message}
          </p>
        )}
      </div>

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 shadow-sm">
          {errorMessage}
        </div>
      )}

      {submitSuccess && (
        <div className="rounded-2xl border border-[#398141]/20 bg-[#398141]/10 px-4 py-3 text-xs text-[#2f6a35] shadow-sm">
          {isUpdate
            ? t("partner.profile.form.successUpdate")
            : t("partner.profile.form.successCreate")}
        </div>
      )}

      <button
        className="w-full rounded-2xl bg-[#398141] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/25 transition hover:bg-[#2f6a35] disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("partner.profile.form.submit.saving")
          : isUpdate
          ? t("partner.profile.form.submit.update")
          : t("partner.profile.form.submit.create")}
      </button>
    </form>
  );
}
