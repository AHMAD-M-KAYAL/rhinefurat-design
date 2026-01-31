import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-3xl font-semibold text-emerald-950">Dashboard</h1>
        <p className="text-base text-emerald-900/70">
          You are signed in. Use this space for authenticated content.
        </p>
        <Link
          className="inline-flex items-center rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:border-emerald-300"
          href="./"
        >
          Go to home
        </Link>
      </div>
    </div>
  );
}
