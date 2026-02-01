"use client";

import { useEffect, useMemo, useState } from "react";
import {
  clearProfileNotice,
  getProfileNotice,
} from "@/lib/auth/auth-storage";

export default function ProfileNoticeBanner() {
  const [notice, setNotice] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const durationMs = 3000;
  const leaveMs = 220;
  const position = useMemo(
    () => ({
      enter: "translate-x-6 opacity-0 scale-[0.98]",
      idle: "translate-x-0 opacity-100 scale-100",
      leave: "translate-x-6 opacity-0 scale-[0.98]",
    }),
    []
  );

  useEffect(() => {
    const storedNotice = getProfileNotice();
    if (storedNotice) {
      setNotice(storedNotice);
      clearProfileNotice();
      setIsVisible(true);
    }
  }, []);

  useEffect(() => {
    if (!notice) {
      return;
    }

    const hideTimer = setTimeout(() => {
      setIsLeaving(true);
    }, durationMs);

    const cleanupTimer = setTimeout(() => {
      setIsVisible(false);
      setIsLeaving(false);
      setNotice("");
    }, durationMs + leaveMs);

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(cleanupTimer);
    };
  }, [notice]);

  if (!notice || !isVisible) {
    return null;
  }

  return (
    <div className="fixed right-5 top-24 z-[60] w-[min(360px,92vw)]">
      <div
        className={`rounded-2xl border border-emerald-200 bg-white/95 px-4 py-3 text-sm text-emerald-900 shadow-[0_14px_35px_rgba(15,26,20,0.18)] backdrop-blur transition duration-200 ${
          isLeaving ? position.leave : position.idle
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m5 12 4 4 10-10"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-500">
              Success
            </p>
            <p className="mt-1 text-sm text-slate-700">{notice}</p>
          </div>
          <button
            type="button"
            className="text-slate-400 transition hover:text-slate-600"
            aria-label="Dismiss notification"
            onClick={() => setIsLeaving(true)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="m6 6 12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-emerald-100">
          <div
            className="h-full w-full origin-left rounded-full bg-emerald-500"
            style={{ animation: `notice-progress ${durationMs}ms linear` }}
          />
        </div>
      </div>
      <style jsx>{`
        @keyframes notice-progress {
          from {
            transform: scaleX(1);
          }
          to {
            transform: scaleX(0);
          }
        }
      `}</style>
    </div>
  );
}
