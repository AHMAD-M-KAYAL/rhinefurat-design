import { locales } from "@/lib/i18n/config";

export function buildLocalePath(targetLocale, pathname = "") {
  const parts = (pathname || "").split("/").filter(Boolean);

  if (parts.length === 0) {
    return `/${targetLocale}`;
  }

  if (locales.includes(parts[0])) {
    parts[0] = targetLocale;
  } else {
    parts.unshift(targetLocale);
  }

  return `/${parts.join("/")}`;
}