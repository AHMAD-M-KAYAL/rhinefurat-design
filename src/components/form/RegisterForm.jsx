"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { registerSchema } from "@/lib/auth/auth-schemas";
import { registerUser } from "@/lib/auth/auth-api";
import { setRegisterResponse } from "@/lib/auth/auth-storage";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";

export default function RegisterForm() {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      role: "developer",
    },
  });

  const onSubmit = async (values) => {
    setServerError("");

    try {
      const response = await registerUser(values);
      setRegisterResponse(response);
      router.push(`/${locale}/verify-otp`);
    } catch (error) {
      setServerError(error?.message || t("auth.register.errors.default"));
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label className="text-sm font-medium text-emerald-900">
          {t("auth.register.fields.email.label")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3 text-sm text-emerald-950 shadow-sm outline-none transition focus:border-emerald-500"
          placeholder={t("auth.register.fields.email.placeholder")}
          type="email"
          {...register("email")}
        />
        {errors.email ? (
          <p className="mt-2 text-xs text-rose-500">{errors.email.message}</p>
        ) : null}
      </div>

      <div>
        <label className="text-sm font-medium text-emerald-900">
          {t("auth.register.fields.password.label")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3 text-sm text-emerald-950 shadow-sm outline-none transition focus:border-emerald-500"
          placeholder={t("auth.register.fields.password.placeholder")}
          type="password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="mt-2 text-xs text-rose-500">{errors.password.message}</p>
        ) : null}
      </div>

      <div>
        <label className="text-sm font-medium text-emerald-900">
          {t("auth.register.fields.phone.label")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3 text-sm text-emerald-950 shadow-sm outline-none transition focus:border-emerald-500"
          placeholder={t("auth.register.fields.phone.placeholder")}
          type="tel"
          {...register("phone_number")}
        />
        {errors.phone_number ? (
          <p className="mt-2 text-xs text-rose-500">
            {errors.phone_number.message}
          </p>
        ) : null}
      </div>

      <div>
        <label className="text-sm font-medium text-emerald-900">
          {t("auth.register.fields.role.label")}
        </label>
        <select
          className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-emerald-950 shadow-sm outline-none transition focus:border-emerald-500"
          {...register("role")}
        >
          <option value="company">{t("auth.roles.company")}</option>
          <option value="partner">{t("auth.roles.partner")}</option>
          <option value="developer">{t("auth.roles.developer")}</option>
        </select>
        {errors.role ? (
          <p className="mt-2 text-xs text-rose-500">{errors.role.message}</p>
        ) : null}
      </div>

      {serverError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-600">
          {serverError}
        </div>
      ) : null}

      <button
        className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("auth.register.actions.creating")
          : t("auth.register.actions.create")}
      </button>

      <div className="text-center text-xs text-emerald-900/60">
        {t("auth.register.actions.alreadyRegistered")}{" "}
        <button
          className="font-semibold text-emerald-700 hover:text-emerald-800"
          type="button"
          onClick={() => router.push(`/${locale}/login`)}
        >
          {t("auth.register.actions.signIn")}
        </button>
      </div>
    </form>
  );
}





