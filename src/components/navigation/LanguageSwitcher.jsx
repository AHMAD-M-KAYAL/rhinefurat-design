"use client";

import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { localeLabels, locales } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";
import useClickOutside from "@/hooks/useClickOutside";
import useDisclosure from "@/hooks/useDisclosure";
import useLocalePath from "@/hooks/useLocalePath";

export default function LanguageSwitcher({
  showOnMobile = false,
  className = "",
  buttonClassName = "",
}) {
  const { locale } = useTranslations();
  const buildLocalePath = useLocalePath();
  const { isOpen, toggle, close } = useDisclosure(false);
  const switcherRef = useRef(null);

  useClickOutside(switcherRef, close, isOpen);

  const wrapperClass = [
    showOnMobile ? "relative" : "relative hidden sm:block",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={switcherRef} className={wrapperClass}>
      <button
        onClick={toggle}
        className={`flex list-none items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:border-[#398141]/40 ${buttonClassName}`}
      >
        <span>{localeLabels[locale]}</span>
        <span className="text-slate-500">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m6 9 6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute end-0 z-50 mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
          >
            {locales.map((value) => (
              <Link
                key={value}
                href={buildLocalePath(value)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-[#f7f700]/30 hover:text-[#398141]"
              >
                <span>{localeLabels[value]}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
