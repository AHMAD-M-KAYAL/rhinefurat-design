import Link from "next/link";
import SharedLayout from "@/components/site-layout/SharedLayout";

export default async function UnauthorizedPage({ params }) {
  const resolvedParams = await params;

  return (
    <SharedLayout
      hero={{
        title: "Unauthorized",
        description:
          "You do not have permission to access this page with the current account.",
      }}
    >
      <section className="bg-[linear-gradient(180deg,#ffffff_0%,#f7faf7_100%)] py-14">
        <div className="mx-auto w-full max-w-3xl px-5">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700">
            This page is available only for company or partner accounts.
          </div>
          <div className="mt-5">
            <Link
              href={`/${resolvedParams.locale}`}
              className="inline-flex items-center justify-center rounded-full bg-[#398141] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2f6a35]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </SharedLayout>
  );
}

