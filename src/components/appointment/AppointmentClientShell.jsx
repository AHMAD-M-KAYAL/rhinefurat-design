"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AppointmentForm from "@/components/appointment/AppointmentForm";
import {
  getStoredProfileComplete,
  getStoredRole,
  getToken,
} from "@/lib/auth/auth-storage";
import { normalizeMeetingDuration } from "@/lib/normalize/meeting-duration";

function resolveCompletionPath(locale, role) {
  if (role === "company") {
    return `/${locale}/complete-profile`;
  }

  if (role === "developer") {
    return `/${locale}/developer/create-profile`;
  }

  if (role === "partner") {
    return `/${locale}/partner/create-profile`;
  }

  return `/${locale}/complete-profile`;
}

async function getDurationOptions(locale, token) {
  const headers = {
    "Accept-Language": locale,
    Accept: "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch("/api/meeting-duration", {
    method: "GET",
    headers,
    credentials: "include",
  });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || "Unable to load durations.";
    throw new Error(message);
  }

  return normalizeMeetingDuration(payload);
}

async function submitAppointment(locale, token, formValues) {
  const headers = {
    "Accept-Language": locale,
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch("/api/appointment/store", {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify({
      comment: formValues.comment,
      date: formValues.date,
      duration: formValues.duration,
      auth_token: token,
    }),
  });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const validationMessage =
      payload &&
      typeof payload === "object" &&
      payload.data &&
      typeof payload.data === "object"
        ? Object.values(payload.data)
            .find((item) => Array.isArray(item) && item.length > 0)?.[0] || ""
        : "";
    const message =
      typeof payload === "string"
        ? payload
        : validationMessage ||
          payload?.message ||
          payload?.error ||
          "Unable to save appointment.";
    return {
      success: false,
      status: response.status,
      message,
    };
  }

  return {
    success: true,
    status: response.status,
    message: typeof payload === "string" ? payload : payload?.message || "",
  };
}

function resolveSubmitErrorMessage(status, message) {
  if (status === 422 && !message) {
    return "الرجاء ادخال بيانات صحيحة";
  }

  return message || `Request failed (${status}).`;
}

export default function AppointmentClientShell({ locale }) {
  const router = useRouter();
  const didInitRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [authToken, setAuthToken] = useState("");
  const [comment, setComment] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [durationOptions, setDurationOptions] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (didInitRef.current) {
      return;
    }

    didInitRef.current = true;
    const frameId = window.requestAnimationFrame(() => {
      const token = getToken() || "";
      const role = getStoredRole();
      const isProfileComplete = getStoredProfileComplete();

      if (!token) {
        router.replace(`/${locale}/login`);
        return;
      }

      if (!isProfileComplete) {
        router.replace(resolveCompletionPath(locale, role));
        return;
      }

      setAuthToken(token);
      setIsLoadingOptions(true);

      getDurationOptions(locale, token)
        .then((options) => {
          window.requestAnimationFrame(() => {
            setDurationOptions(options);
            setIsReady(true);
            setIsLoadingOptions(false);
          });
        })
        .catch((error) => {
          window.requestAnimationFrame(() => {
            setLoadError(error.message || "Unable to load appointment form data.");
            setIsReady(true);
            setIsLoadingOptions(false);
          });
        });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [locale, router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    setIsSubmitting(true);

    try {
      const result = await submitAppointment(locale, authToken, {
        comment,
        date,
        duration,
      });

      if (!result.success) {
        setSubmitError(resolveSubmitErrorMessage(result.status, result.message));
        setIsSubmitting(false);
        return;
      }

      setSubmitSuccess(result.message || "Appointment saved successfully.");
      setIsSubmitting(false);
      router.push(`/${locale}?appointment_notice=success`);
    } catch {
      setSubmitError("Unable to submit appointment.");
      setIsSubmitting(false);
    }
  }

  if (!isReady || isLoadingOptions) {
    return (
      <div className="rounded-2xl border border-[#398141]/15 bg-white/95 px-6 py-10 text-center text-sm text-slate-600 shadow-[0_12px_28px_rgba(15,26,20,0.08)]">
        Loading appointment form...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-[#f0e8a0] bg-[#fffde7] px-6 py-4 text-sm text-slate-700">
        {loadError}
      </div>
    );
  }

  return (
    <AppointmentForm
      durationOptions={durationOptions}
      comment={comment}
      date={date}
      duration={duration}
      isSubmitting={isSubmitting}
      submitError={submitError}
      submitSuccess={submitSuccess}
      onCommentChange={setComment}
      onDateChange={setDate}
      onDurationChange={setDuration}
      onSubmit={handleSubmit}
    />
  );
}
