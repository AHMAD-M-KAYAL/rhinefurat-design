"use client";

import { useEffect, useState } from "react";
import {
  getLoginPath,
  getToken,
  isTokenExpired,
} from "@/lib/auth/auth-storage";

export default function ProtectedLayout({ children }) {
  const [isReady, setIsReady] = useState(false);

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
        Checking your session...
      </div>
    );
  }

  return <>{children}</>;
}

