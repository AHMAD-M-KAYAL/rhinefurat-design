import CompanyValues from "@/components/about-us/CompanyValues";
import WhyChooseUs from "@/components/about-us/WhyChooseUs";
import WorkTeam from "@/components/about-us/WorkTeam";
import SharedLayout from "@/components/site-layout/SharedLayout";
import { locales } from "@/lib/i18n/config";
import { getAboutUsPageData } from "@/lib/server/about-us-data";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function AboutUsPage({ params }) {
  const resolvedParams = await params;
  const { aboutHero, companyValues, whyChooseUs, workTeam } =
    await getAboutUsPageData(resolvedParams.locale);

  return (
    <SharedLayout
      hero={{ title: aboutHero.title, description: aboutHero.description }}
    >
      <CompanyValues items={companyValues} />
      <WhyChooseUs items={whyChooseUs} />
      <WorkTeam items={workTeam} />
    </SharedLayout>
  );
}
