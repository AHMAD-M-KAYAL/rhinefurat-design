import { useEffect } from "react";
import { defaultLocale, getDirection, isSupportedLocale } from "@/lib/i18n/config";

export default function useDocumentLocale(locale) {
  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
    const direction = getDirection(resolvedLocale);
    const root = document.documentElement;

    root.lang = resolvedLocale;
    root.dir = direction;
  }, [locale]);
}