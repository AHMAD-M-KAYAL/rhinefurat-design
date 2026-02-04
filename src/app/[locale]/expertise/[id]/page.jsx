import NavigationPageLayout from "@/components/page-layouts/NavigationPageLayout";
import { getServerTranslations } from "@/lib/i18n/server-translations";

function formatLabel(value) {
  if (!value) {
    return "";
  }

  return decodeURIComponent(String(value))
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function ExpertiseDetailPage({ params }) {
  const resolvedParams = await params;
  const { t } = await getServerTranslations(resolvedParams?.locale);
  const title = t("nav.expertise");
  const description = t("hero.subtitle");
  const detailLabel = formatLabel(resolvedParams?.id);

  return (
    <NavigationPageLayout
      hero={{ title, description }}
      title={detailLabel || title}
      body={t("navPages.detailBody")}
    />
  );
}
