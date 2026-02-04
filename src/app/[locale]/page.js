import HomeContent from "@/components/page-layouts/HomeContent";
import SharedLayout from "@/components/site-layout/SharedLayout";
import { locales } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default function LocalePage() {
  return (
    <SharedLayout>
      <HomeContent />
    </SharedLayout>
  );
}
