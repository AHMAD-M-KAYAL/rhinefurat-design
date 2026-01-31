import { Providers } from "../providers";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export async function generateMetadata({ params }) {
  const { locale: paramLocale } = await params;
  const resolvedLocale = isSupportedLocale(paramLocale)
    ? paramLocale
    : defaultLocale;
  const messages = await getMessages(resolvedLocale);
  const title = messages?.meta?.title || "RhineFurat";
  const description =
    messages?.meta?.description ||
    "RhineFurat platform for remote developers and teams.";

  return { title, description };
}

export default async function LocaleLayout({ children, params }) {
  const { locale: paramLocale } = await params;
  const resolvedLocale = isSupportedLocale(paramLocale) ? paramLocale : defaultLocale;
  const messages = await getMessages(resolvedLocale);

  return (
    <Providers locale={resolvedLocale} messages={messages}>
      {children}
    </Providers>
  );
}
