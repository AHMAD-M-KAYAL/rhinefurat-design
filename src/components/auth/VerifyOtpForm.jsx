"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { verifyOtpSchema } from "@/lib/auth/auth-schemas";
import {
  clearPendingEmail,
  clearOtpNotice,
  getPendingEmail,
  getOtpNotice,
  getStoredRole,
  setProfileNotice,
  setStoredUser,
  setToken,
} from "@/lib/auth/auth-storage";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";

const otpFormSchema = verifyOtpSchema.pick({ otp: true });

export default function VerifyOtpForm({ onVerifyOtp, onResendOtp }) {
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
      if (typeof onVerifyOtp !== "function") {
        throw new Error(t("auth.verify.errors.default"));
      }
      const response = await onVerifyOtp({
        email,
        otp: values.otp,
      });

      if (!response || typeof response === "string") {
        throw new Error(response || t("auth.verify.errors.default"));
      }

      const token = response.data.token;
      const user = response.data.user;
      const profileCompleteValue = user.is_profile_complete;
      const isProfileComplete = profileCompleteValue === true;

      if (!token) {
        throw new Error(t("auth.verify.errors.missingToken"));
      }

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
        className="w-full rounded-2xl border px-4 py-3 text-sm cursor-pointer"
        onClick={async () => {
          if (!email) {
            setServerError(t("auth.verify.errors.missingEmail"));
            return;
          }
          setServerError("");
          try {
            if (typeof onResendOtp !== "function") {
              throw new Error(t("auth.verify.errors.default"));
            }
            await onResendOtp({ email });
          } catch (error) {
            setServerError(error?.message || t("auth.verify.errors.default"));
          }
        }}
      >
        {t("auth.verify.resend.action")}
      </button>
    </form>
  );
}
