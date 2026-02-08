"use client";

import { useRouter } from "next/navigation";
import {
  getStoredProfileComplete,
  getStoredRole,
  getToken,
} from "@/lib/auth/auth-storage";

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

export default function AppointmentAccessButton({
  locale,
  className,
  children,
}) {
  const router = useRouter();

  function handleClick() {
    const hasToken = Boolean(getToken());
    const isProfileComplete = getStoredProfileComplete();
    const role = getStoredRole();

    if (!hasToken) {
      router.push(`/${locale}/login`);
      return;
    }

    if (isProfileComplete) {
      router.push(`/${locale}/appointment`);
      return;
    }

    router.push(resolveCompletionPath(locale, role));
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}

