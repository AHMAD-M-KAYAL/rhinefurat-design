import MarketScanClientShell from "@/components/market-scan/MarketScanClientShell";
import SharedLayout from "@/components/site-layout/SharedLayout";

export default async function MarketScanPage({ params }) {
  const resolvedParams = await params;

  return (
    <SharedLayout
      hero={{
        title: "Market Scan Request",
        description:
          "Create a hiring request for one or multiple developers with role, location, and experience details.",
      }}
    >
      <section className="bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] py-12">
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="mb-5 rounded-2xl border border-[#398141]/15 bg-white/90 px-5 py-4 shadow-[0_12px_30px_rgba(15,26,20,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2f6a35]">
              Hiring Request
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Add one or more developer profiles, then submit your market scan request.
            </p>
          </div>
          <MarketScanClientShell locale={resolvedParams.locale} />
        </div>
      </section>
    </SharedLayout>
  );
}
