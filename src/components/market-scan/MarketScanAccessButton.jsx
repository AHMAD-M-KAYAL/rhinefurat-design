"use client";

import { useRouter } from "next/navigation";
import {
  getStoredProfileComplete,
  getStoredRole,
  getToken,
} from "@/lib/auth/auth-storage";

function isMarketScanRole(role) {
  return role === "company" || role === "partner";
}

function resolveCompletionPath(locale, role) {
  if (role === "company") {
    return `/${locale}/complete-profile`;
  }

  if (role === "partner") {
    return `/${locale}/partner/create-profile`;
  }

  if (role === "developer") {
    return `/${locale}/developer/create-profile`;
  }

  return `/${locale}/complete-profile`;
}

export default function MarketScanAccessButton({ locale, className, children }) {
  const router = useRouter();

  function handleClick() {
    const hasToken = Boolean(getToken());
    const role = getStoredRole();
    const isProfileComplete = getStoredProfileComplete();

    if (!hasToken) {
      router.push(`/${locale}/login`);
      return;
    }

    if (!isMarketScanRole(role)) {
      router.push(`/${locale}/unauthorized`);
      return;
    }

    if (!isProfileComplete) {
      router.push(resolveCompletionPath(locale, role));
      return;
    }

    router.push(`/${locale}/market-scan`);
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}

