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
      <section className="bg-muted pb-16 pt-8">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-3 px-6 text-center">
          <AppointmentAccessButton
            locale={resolvedParams.locale}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-7 py-3 text-sm font-medium text-white transition hover:bg-primary-dark"
          >
            Add Appointment
          </AppointmentAccessButton>
          {shouldShowMarketScanButton ? (
            <MarketScanAccessButton
              locale={resolvedParams.locale}
              className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-7 py-3 text-sm font-medium text-foreground transition hover:border-primary/30 hover:bg-primary-light"
            >
              Market Scan Request
            </MarketScanAccessButton>
          ) : null}
        </div>
      </section>
    </SharedLayout>
  );
}
