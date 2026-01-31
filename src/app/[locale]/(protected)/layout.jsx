"use client";

import { useEffect, useState } from "react";
import {
  getLoginPath,
  getToken,
  isTokenExpired,
} from "@/lib/auth/auth-storage";
import { useTranslations } from "@/providers/TranslationProvider";

export default function ProtectedLayout({ children }) {
  const [isReady, setIsReady] = useState(false);
  const { t } = useTranslations();

  useEffect(() => {
    const token = getToken();

    if (!token || isTokenExpired(token)) {
      if (typeof window !== "undefined") {
        window.location.assign(getLoginPath(window.location.pathname));
      }
      return;
    }

    setIsReady(true);
  }, []);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-emerald-700">
        {t("auth.session.checking")}
      </div>
    );
  }

  return <>{children}</>;
}

