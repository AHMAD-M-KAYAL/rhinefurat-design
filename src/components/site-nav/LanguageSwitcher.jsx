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
        className={`flex list-none items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground/80 transition hover:border-primary/30 hover:bg-muted ${buttonClassName}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-foreground/50">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2Z" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span>{localeLabels[locale]}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-foreground/40">
          <path
            d="m6 9 6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute end-0 z-50 mt-2 w-44 rounded-xl border border-border bg-background p-1.5 shadow-lg shadow-foreground/5"
          >
            {locales.map((value) => (
              <Link
                key={value}
                href={buildLocalePath(value)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground/80 transition hover:bg-primary-light hover:text-primary"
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
