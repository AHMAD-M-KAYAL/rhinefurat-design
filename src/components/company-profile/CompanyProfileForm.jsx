"use client";

import { useParams } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useCompanyProfileForm } from "@/hooks/company/useCompanyProfileForm";
import { useTranslations } from "@/providers/TranslationProvider";
import CompanyIdentitySection from "@/components/company-profile/CompanyIdentitySection";
import CompanyBusinessSection from "@/components/company-profile/CompanyBusinessSection";
import CompanyDescriptionSection from "@/components/company-profile/CompanyDescriptionSection";
import CompanyLocationSection from "@/components/company-profile/CompanyLocationSection";

function resolveLocale(params) {
  return typeof params?.locale === "string" && isSupportedLocale(params.locale)
    ? params.locale
    : defaultLocale;
}

export default function CompanyProfileForm({
  mode = "create",
  initialValues,
  formData,
  isLoading = false,
  loadError = "",
  onSubmitProfile,
}) {
  const params = useParams();
  const locale = resolveLocale(params);
  const { t } = useTranslations();
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    countries,
    companyTypes,
    isLoading: isFormLoading,
    errorMessage,
    submitSuccess,
    isUpdate,
    validateWebsite,
    validateCompanyType,
    validateCountry,
  } = useCompanyProfileForm({
    mode,
    locale,
    initialValues,
    formData,
    isLoading,
    loadError,
    onSubmitProfile,
  });

  if (isFormLoading) {
    return (
      <div className="rounded-3xl border border-[#398141]/15 bg-[#398141]/10 px-5 py-4 text-sm text-[#2f6a35]">
        {t("company.profile.form.loading")}
      </div>
    );
  }

  const typeValue = watch("type");
  const countryValue = watch("country_id");

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <CompanyIdentitySection
        register={register}
        errors={errors}
        typeValue={typeValue}
        companyTypes={companyTypes}
        setValue={setValue}
        validateCompanyType={validateCompanyType}
        t={t}
      />
      <CompanyBusinessSection
        register={register}
        errors={errors}
        validateWebsite={validateWebsite}
        t={t}
      />
      <CompanyDescriptionSection register={register} errors={errors} t={t} />
      <CompanyLocationSection
        register={register}
        errors={errors}
        countries={countries}
        countryValue={countryValue}
        setValue={setValue}
        validateCountry={validateCountry}
        t={t}
      />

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

