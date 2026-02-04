import NavigationPageLayout from "@/components/page-layouts/NavigationPageLayout";
import { locales } from "@/lib/i18n/config";
import { getServerTranslations } from "@/lib/i18n/server-translations";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function ResourcesPage({ params }) {
  const resolvedParams = await params;
  const { t } = await getServerTranslations(resolvedParams?.locale);
  const title = t("nav.resources");
  const description = t("hero.subtitle");

  return (
    <NavigationPageLayout
      hero={{ title, description }}
      title={title}
      body={t("navPages.defaultBody")}
    />
  );
}
