"use client";

import AuthShell from "@/components/auth/AuthShell";
import VerifyOtpForm from "@/components/auth/VerifyOtpForm";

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

export default function VerifyOtpPage() {
  return (
    <AuthShell
      titleKey="auth.verify.title"
      subtitleKey="auth.verify.subtitle"
    >
      <VerifyOtpForm
        onVerifyOtp={(payload) => postJson("/api/verify-otp", payload)}
        onResendOtp={(payload) => postJson("/api/resend-otp", payload)}
      />
    </AuthShell>
  );
}
