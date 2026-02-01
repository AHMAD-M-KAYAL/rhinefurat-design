"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { verifyOtpSchema } from "@/lib/auth/auth-schemas";
import { resendOtp, verifyOtp } from "@/lib/auth/auth-api";
import {
  clearPendingEmail,
  clearOtpNotice,
  getPendingEmail,
  getOtpNotice,
  getStoredRole,
  getRegisterResponse,
  clearRegisterResponse,
  normalizeProfileComplete,
  setProfileNotice,
  setStoredUser,
  setToken,
} from "@/lib/auth/auth-storage";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";

const otpFormSchema = verifyOtpSchema.pick({ otp: true });

export default function VerifyOtpForm() {
  const router = useRouter();
  const { t } = useTranslations();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;

  const [email, setEmail] = useState("");
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");

  const profileIncompleteMessage =
    "Voltooi alstublieft uw profiel om verder te gaan.";

  const resolveProfileComplete = (response, user) =>
    response?.data?.data?.user?.is_profile_complete ??
    response?.data?.user?.is_profile_complete ??
    response?.user?.is_profile_complete ??
    response?.data?.is_profile_complete ??
    response?.is_profile_complete ??
    user?.is_profile_complete;

  const resolveFieldError = (error) => {
    if (!error?.message) {
      return "";
    }
    const translated = t(error.message);
    return translated === error.message ? error.message : translated;
  };

  useEffect(() => {
    const pendingEmail = getPendingEmail();
    if (pendingEmail) {
      setEmail(pendingEmail);
    } else {
      const registerResponse = getRegisterResponse();
      const registerEmail =
        registerResponse?.data?.data?.user?.email ||
        registerResponse?.data?.user?.email ||
        registerResponse?.data?.email ||
        registerResponse?.email ||
        "";
      setEmail(registerEmail);
    }
    const storedNotice = getOtpNotice();
    if (storedNotice) {
      setNotice(storedNotice);
      clearOtpNotice();
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(otpFormSchema),
    mode: "onBlur",
  });

  const onSubmit = async (values) => {
    setServerError("");

    if (!email) {
      setServerError(t("auth.verify.errors.missingEmail"));
      return;
    }

    try {
      const response = await verifyOtp({ email, otp: values.otp });

      const token =
        response?.data?.data?.token ||
        response?.data?.token ||
        response?.token;

      const user =
        response?.data?.data?.user ||
        response?.data?.user ||
        response?.user;
      const profileCompleteValue = resolveProfileComplete(response, user);
      const isProfileComplete = normalizeProfileComplete(profileCompleteValue);

      if (!token) {
        throw new Error(t("auth.verify.errors.missingToken"));
      }

      setToken(token);
      setStoredUser({
        ...(user && typeof user === "object" ? user : {}),
        is_profile_complete: profileCompleteValue,
      });
      clearPendingEmail();
      clearRegisterResponse();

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

      if (response?.message === profileIncompleteMessage) {
        setProfileNotice(t("auth.profile.notice"));
        router.replace(`/${locale}/profile`);
        return;
      }

      router.replace(`/${locale}`);
    } catch (error) {
      setServerError(error?.message || t("auth.verify.errors.default"));
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-xs">
        {email
          ? t("auth.verify.info").replace("{email}", email)
          : t("auth.verify.missingEmail")}
      </div>

      {notice && (
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-xs">
          {notice}
        </div>
      )}

      <div>
        <label className="text-sm font-medium">
          {t("auth.verify.fields.otp.label")}
        </label>
        <input
          className="mt-2 w-full rounded-2xl border px-4 py-3"
          placeholder={t("auth.verify.fields.otp.placeholder")}
          {...register("otp")}
        />
        {errors.otp && (
          <p className="mt-2 text-xs text-rose-500">
            {resolveFieldError(errors.otp)}
          </p>
        )}
      </div>

      {serverError && (
        <div className="rounded-2xl bg-rose-50 px-4 py-3 text-xs text-rose-600">
          {serverError}
        </div>
      )}

      <button
        className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-white"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? t("auth.verify.actions.verifying")
          : t("auth.verify.actions.verify")}
      </button>

      <button
        type="button"
        className="w-full rounded-2xl border px-4 py-3 text-sm"
        onClick={() => resendOtp({ email })}
      >
        {t("auth.verify.resend.action")}
      </button>
    </form>
  );
}





