"use client";

import { createContext, useContext, useMemo } from "react";
import useDocumentLocale from "@/hooks/useDocumentLocale";

const TranslationContext = createContext({
  locale: "nl",
  t: (key) => key,
});

function translate(messages, key) {
  if (typeof key !== "string" || !key.length) {
    return "";
  }

  return key.split(".").reduce((value, segment) => value?.[segment], messages);
}

export function TranslationProvider({ children, locale, messages }) {
  useDocumentLocale(locale);

  const value = useMemo(() => {
    return {
      locale,
      t: (key) => translate(messages, key) ?? key,
    };
  }, [locale, messages]);

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslations() {
  return useContext(TranslationContext);
}
