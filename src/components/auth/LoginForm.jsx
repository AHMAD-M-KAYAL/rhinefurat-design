"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { loginSchema } from "@/lib/auth/auth-schemas";
import {
  clearPendingEmail,
  getStoredRole,
  setPendingEmail,
  setStoredUser,
  setToken,
  setOtpNotice,
  setProfileNotice,
} from "@/lib/auth/auth-storage";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";

async function postJson(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Request failed.";
    throw new Error(message);
  }

  return payload;
}

export default function LoginForm({ onSubmitLogin }) {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;

  const [serverError, setServerError] = useState("");

  const otpRequiredMessage = "Account registered, please verify OTP";
  const profileIncompleteMessage =
    "Voltooi alstublieft uw profiel om verder te gaan.";

  const resolveFieldError = (error) => {
    if (!error?.message) {
      return "";
    }
    const translated = t(error.message);
    return translated === error.message ? error.message : translated;
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  const onSubmit = async (values) => {
    setServerError("");

    try {
      const submitLogin =
        typeof onSubmitLogin === "function"
          ? onSubmitLogin
          : (payload) => postJson("/api/login", payload);
      const response = await submitLogin(values);
      if (!response || typeof response === "string") {
        throw new Error(response || t("auth.login.errors.default"));
      }

      /** -----------------------------
       * 1️⃣ OTP REQUIRED
       * ----------------------------- */
      const otpRequired =
        response?.code === "OTP_REQUIRED" ||
        response?.message === otpRequiredMessage;

      if (otpRequired) {
        setPendingEmail(values.email);
        setOtpNotice(response?.message || otpRequiredMessage);
        router.push(`/${locale}/verify-otp`);
        return;
      }

      /** -----------------------------
       * TOKEN HANDLING (MAIN FIX)
       * ----------------------------- */
      const token = response.data.token;
      const user = response.data.user;
      const profileCompleteValue = user.is_profile_complete;
      const isProfileComplete = profileCompleteValue === true;

      if (token) {
        setToken(token);

        setStoredUser({
          email: user.email,
          phone_number: user.phone_number,
          role: user.role,
          is_profile_complete: profileCompleteValue,
        });

        clearPendingEmail();

        const storedRole = getStoredRole();
        if (storedRole === "developer") {
          router.replace(
            isProfileComplete
              ? `/${locale}`
              : `/${locale}/developer/create-profile`
          );
          return;
        }
        if (storedRole === "company") {
          if (!isProfileComplete) {
            if (response?.message === profileIncompleteMessage) {
              setProfileNotice(t("auth.profile.notice"));
            }
            router.replace(`/${locale}/complete-profile`);
            return;
          }
          router.replace(`/${locale}`);
          return;
        }
        if (storedRole === "partner") {
          if (!isProfileComplete) {
            if (response?.message === profileIncompleteMessage) {
              setProfileNotice(t("auth.profile.notice"));
            }
            router.replace(`/${locale}/partner/create-profile`);
            return;
          }
          router.replace(`/${locale}`);
          return;
        }

        /** -----------------------------
         * INCOMPLETE PROFILE
         * ----------------------------- */
        if (response?.message === profileIncompleteMessage) {
          setProfileNotice(t("auth.profile.notice"));
          router.replace(`/${locale}/profile`);
          return;
        }

        /** -----------------------------
         * SUCCESS LOGIN
         * ----------------------------- */
        router.replace(`/${locale}`);
        return;
      }

      /** -----------------------------
       *  NO TOKEN = REAL ERROR
       * ----------------------------- */
      throw new Error(response?.message || t("auth.login.errors.default"));
    } catch (error) {
      setServerError(error?.message || t("auth.login.errors.default"));
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground/70">
          {t("auth.login.fields.email.label")}
        </label>
        <input
          className="w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-foreground/40 focus:border-primary focus:ring-2 focus:ring-primary/20"
          placeholder={t("auth.login.fields.email.placeholder")}
          type="email"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-rose-500">
            {resolveFieldError(errors.email)}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground/70">
          {t("auth.login.fields.password.label")}
        </label>
        <input
          className="w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-foreground/40 focus:border-primary focus:ring-2 focus:ring-primary/20"
          placeholder={t("auth.login.fields.password.placeholder")}
          type="password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-rose-500">
            {resolveFieldError(errors.password)}
          </p>
        )}
      </div>

      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-600">
          {serverError}
        </div>
      )}

      <button
        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-medium text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("auth.login.actions.signingIn")
          : t("auth.login.actions.signIn")}
      </button>

      <div className="text-center text-sm text-foreground/50">
        {t("auth.login.actions.newHere")}{" "}
        <button
          className="font-medium text-primary hover:text-primary-dark"
          type="button"
          onClick={() => router.push(`/${locale}/register`)}
        >
          {t("auth.login.actions.createAccount")}
        </button>
      </div>
    </form>
  );
}
