"use client";

import { useEffect, useState } from "react";
import {
  clearProfileNotice,
  getProfileNotice,
} from "@/lib/auth/auth-storage";

const APPOINTMENT_SUCCESS_MESSAGE = "Your appointment has been saved successfully.";

function clearAppointmentNoticeQueryParam() {
  const query = new URLSearchParams(window.location.search);
  query.delete("appointment_notice");
  const nextSearch = query.toString();
  const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
  window.history.replaceState({}, "", nextUrl);
}

export default function ProfileNoticeBanner() {
  const [notice, setNotice] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const durationMs = 3600;
  const leaveMs = 220;

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const query = new URLSearchParams(window.location.search);
      const appointmentNotice = query.get("appointment_notice");

      if (appointmentNotice === "success") {
        setNotice(APPOINTMENT_SUCCESS_MESSAGE);
        setIsVisible(true);
        clearAppointmentNoticeQueryParam();
        return;
      }

      const storedNotice = getProfileNotice();
      if (storedNotice) {
        clearProfileNotice();
        setNotice(storedNotice);
        setIsVisible(true);
      }
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (!notice || isLeaving) {
      return;
    }

    const hideTimer = setTimeout(() => {
      setIsLeaving(true);
    }, durationMs);

    return () => clearTimeout(hideTimer);
  }, [durationMs, isLeaving, notice]);

  useEffect(() => {
    if (!isLeaving) {
      return;
    }

    const cleanupTimer = setTimeout(() => {
      setIsVisible(false);
      setIsLeaving(false);
      setNotice("");
    }, leaveMs);

    return () => {
      clearTimeout(cleanupTimer);
    };
  }, [isLeaving, leaveMs]);

  if (!notice || !isVisible) {
    return null;
  }

  return (
    <div className="fixed right-3 top-24 z-[60] w-[min(540px,95vw)]">
      <div
        className={`rounded-[1.45rem] border border-[#96e7d8] bg-[#f2f4ef]/95 px-5 py-4 text-sm text-emerald-900 shadow-[0_16px_36px_rgba(36,74,39,0.16)] backdrop-blur transition duration-200 ${
          isLeaving
            ? "translate-y-2 opacity-0 scale-[0.99]"
            : "translate-x-0 opacity-100 scale-100"
        }`}
      >
        <div className="flex items-start gap-4">
          <span className="mt-0.5 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#b9ebd2] text-[#068658]">
            <svg
              width="22"
              height="22"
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
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#00b36d]">
              Success
            </p>
            <p className="mt-1 text-[1.125rem] leading-[1.45] text-slate-700">
              {notice}
            </p>
          </div>
          <button
            type="button"
            className="text-slate-400 transition hover:text-slate-600"
            aria-label="Dismiss notification"
            onClick={() => setIsLeaving(true)}
          >
            <svg
              width="21"
              height="21"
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
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#c6e8d6]">
          <div
            className="h-full w-full origin-left rounded-full bg-[#17b86f]"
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
