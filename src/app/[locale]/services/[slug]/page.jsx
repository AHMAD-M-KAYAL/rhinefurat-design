import { notFound } from "next/navigation";
import AppointmentAccessButton from "@/components/appointment/AppointmentAccessButton";
import MarketScanAccessButton from "@/components/market-scan/MarketScanAccessButton";
import ServiceAfterProgressSection from "@/components/services/ServiceAfterProgressSection";
import ServiceHowWorkSection from "@/components/services/ServiceHowWorkSection";
import SharedLayout from "@/components/site-layout/SharedLayout";
import { getNavbarData, getServiceBySlug } from "@/lib/server/service-data";

export default async function ServiceDetailPage({ params }) {
  const resolvedParams = await params;
  const [service, navbarData] = await Promise.all([
    getServiceBySlug(resolvedParams.slug, resolvedParams.locale),
    getNavbarData(resolvedParams.locale),
  ]);

  if (!service?.title) {
    notFound();
  }

  const hero = {
    title: service.title,
    description: service.description,
  };
  const howWorkItems = Array.isArray(service.how_work) ? service.how_work : [];
  const afterProgressItems = Array.isArray(service.after_progress)
    ? service.after_progress
    : [];
  const serviceItems = Array.isArray(navbarData?.serviceItems)
    ? navbarData.serviceItems
    : [];
  const currentServiceIndex = serviceItems.findIndex(
    (item) => item.slug === resolvedParams.slug
  );
  const shouldShowMarketScanButton =
    currentServiceIndex === 1 || currentServiceIndex === 2;

  return (
    <SharedLayout hero={hero}>
      <ServiceHowWorkSection items={howWorkItems} />
      <ServiceAfterProgressSection items={afterProgressItems} />
      <section className="bg-[linear-gradient(180deg,#ffffff_0%,#f7faf7_100%)] pb-16 pt-6">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-3 px-5 text-center">
          <AppointmentAccessButton
            locale={resolvedParams.locale}
            className="inline-flex items-center justify-center rounded-full bg-[#398141] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-[#398141]/20 transition hover:bg-[#2f6a35] sm:text-base"
          >
            Add Appointment
          </AppointmentAccessButton>
          {shouldShowMarketScanButton ? (
            <MarketScanAccessButton
              locale={resolvedParams.locale}
              className="inline-flex items-center justify-center rounded-full border border-[#398141]/30 bg-white px-7 py-3 text-sm font-semibold text-[#2f6a35] shadow-sm transition hover:border-[#398141]/45 hover:bg-[#398141]/5 sm:text-base"
            >
              Market Scan Request
            </MarketScanAccessButton>
          ) : null}
        </div>
      </section>
    </SharedLayout>
  );
}
