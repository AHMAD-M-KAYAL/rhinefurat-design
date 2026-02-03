import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

function translate(messages, key) {
  if (typeof key !== "string" || !key.length) {
    return "";
  }

  return key
    .split(".")
    .reduce((value, segment) => value?.[segment], messages);
}

export async function getServerTranslations(locale) {
  const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
  const messages = await getMessages(resolvedLocale);

  return {
    locale: resolvedLocale,
    t: (key) => translate(messages, key) ?? key,
  };
}
