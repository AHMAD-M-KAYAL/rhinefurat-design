export const locales = ["nl", "en", "ar"];
export const defaultLocale = "nl";

export const localeLabels = {
  nl: "Nederlands",
  en: "English",
  ar: "العربية",
};

export const rtlLocales = new Set(["ar"]);

export function isSupportedLocale(locale) {
  return locales.includes(locale);
}

export function getDirection(locale) {
  return rtlLocales.has(locale) ? "rtl" : "ltr";
}
