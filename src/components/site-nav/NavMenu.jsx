"use client";

import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "@/providers/TranslationProvider";
import { getDirection } from "@/lib/i18n/config";
import useClickOutside from "@/hooks/useClickOutside";
import useDisclosure from "@/hooks/useDisclosure";

export default function NavMenu({ item }) {
  const { t, locale } = useTranslations();
  const { isOpen, open, toggle, close } = useDisclosure(false);
  const menuRef = useRef(null);
  const direction = getDirection(locale);
  const submenuAlignClass =
    direction === 'rtl' ? 'right-full mr-2' : 'left-full ml-2';
  const submenuMotionClass =
    direction === 'rtl' ? '-translate-x-2' : 'translate-x-2';
  const children = Array.isArray(item?.children) ? item.children : [];

  useClickOutside(menuRef, close, isOpen);

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={open}
      onMouseLeave={close}
    >
      <div className="flex items-center">
        <Link
          href={item?.href || "#"}
          className="rounded-lg px-3 py-2 text-sm text-foreground/80 transition hover:bg-muted hover:text-primary"
        >
          <span>{t(`nav.${item.key}`)}</span>
        </Link>
        <button
          type="button"
          onClick={toggle}
          className="-ms-1.5 rounded-md p-1 text-foreground/50 transition hover:text-primary"
          aria-label={t("nav.openMenu")}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m6 9 6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute start-0 top-full z-50 mt-2 w-60 rounded-xl border border-border bg-background p-2 shadow-lg shadow-foreground/5"
          >
            <div className="space-y-0.5 text-sm text-foreground/70">
              {children.map((child, index) => {
                const label =
                  typeof child?.title === 'string' && child.title.trim()
                    ? child.title.trim()
                    : t(`nav.${item.key}Menu.${child?.key}`);
                const technologies = Array.isArray(child?.technologies)
                  ? child.technologies.filter(
                      (tech) => typeof tech?.title === 'string' && tech.title.trim()
                    )
                  : [];
                const childKey = child?.id ?? child?.slug ?? child?.title ?? child?.key ?? index;

                return (
                  <div key={childKey} className="relative group">
                    <Link
                      href={child?.href || item?.href || "#"}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition hover:bg-primary-light hover:text-primary"
                    >
                      <span>{label}</span>
                      {technologies.length ? (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                          className="shrink-0"
                        >
                          <path
                            d="m6 9 6 6 6-6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : null}
                    </Link>
                    {technologies.length ? (
                      <div
                        className={`absolute ${submenuAlignClass} ${submenuMotionClass} top-0 z-50 w-52 rounded-xl border border-border bg-background p-2 shadow-lg shadow-foreground/5 opacity-0 invisible transition duration-200 ease-out group-hover:visible group-hover:opacity-100 group-hover:translate-x-0`}
                      >
                        <ul className="space-y-0.5 text-sm text-foreground/70">
                          {technologies.map((tech, techIndex) => {
                            const techKey = tech?.id ?? tech?.slug ?? tech?.title ?? techIndex;
                            return (
                              <li key={techKey}>
                                <span className="block rounded-lg px-3 py-1.5 text-left transition hover:bg-primary-light hover:text-primary">
                                  {tech.title}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
