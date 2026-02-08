import AppointmentClientShell from "@/components/appointment/AppointmentClientShell";
import SharedLayout from "@/components/site-layout/SharedLayout";
import { locales } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function AppointmentPage({ params }) {
  const resolvedParams = await params;

  return (
    <SharedLayout
      hero={{
        title: "Add Appointment",
        description:
          "Schedule your appointment by selecting a date and meeting duration.",
      }}
    >
      <section className="bg-[linear-gradient(180deg,#ffffff_0%,#f7faf7_100%)] py-12">
        <div className="mx-auto w-full max-w-3xl px-5">
          <AppointmentClientShell locale={resolvedParams.locale} />
        </div>
      </section>
    </SharedLayout>
  );
}
