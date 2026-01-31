"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { getStoredProfileComplete, getStoredRole } from "@/lib/auth/auth-storage";
import Navbar from "@/components/navigation/Navbar";
import DeveloperCreateProfileForm from "@/components/form/DeveloperCreateProfileForm";

export default function DeveloperCreateProfilePage() {
  const router = useRouter();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" && isSupportedLocale(params.locale)
      ? params.locale
      : defaultLocale;
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const role = getStoredRole();
    if (role !== "developer") {
      router.replace(`/${locale}`);
      return;
    }
    const isProfileComplete = getStoredProfileComplete();
    if (isProfileComplete) {
      router.replace(`/${locale}`);
      return;
    }
    setIsReady(true);
  }, [locale, router]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-emerald-700">
        Checking your role...
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#3981411f,_transparent_55%),linear-gradient(180deg,_#f7faf7_0%,_#ffffff_45%)] px-4 pb-16 pt-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#398141]/20 bg-[#398141]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#2f6a35]">
                Developer profile
              </span>
              <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
                Complete your profile with confidence
              </h1>
              <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
                Add your experience, expertise, and CV to unlock the full RhineFurat
                marketplace. It only takes a few minutes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600">
                Estimated time: 3-5 minutes
              </span>
              <button
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
                type="button"
                onClick={() => router.push(`/${locale}`)}
              >
                Skip for now
              </button>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <aside className="space-y-6 rounded-3xl border border-[#398141]/12 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,26,20,0.08)] backdrop-blur">
              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-slate-900">
                  Why complete your profile?
                </h2>
                <p className="text-sm text-slate-600">
                  A complete profile increases your visibility to clients and
                  helps us match you with the right opportunities.
                </p>
              </div>
              <div className="rounded-2xl border border-[#398141]/15 bg-[#398141]/10 p-4 text-sm text-[#2f6a35]">
                Tip: Use a clear job title and upload your latest PDF CV for the
                best review speed.
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#398141]" />
                  <p>Showcase skills with expertises and technologies.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#398141]" />
                  <p>Share links to your GitHub, LinkedIn, or portfolio.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#398141]" />
                  <p>Profiles with CVs are prioritized by our team.</p>
                </div>
              </div>
            </aside>

            <div className="space-y-6 rounded-3xl border border-[#398141]/12 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,26,20,0.08)] backdrop-blur">
              <DeveloperCreateProfileForm />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
