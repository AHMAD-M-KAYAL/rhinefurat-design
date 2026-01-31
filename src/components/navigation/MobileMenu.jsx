"use client";

import { useEffect, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDirection, localeLabels, locales } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";
import useDisclosure from "@/hooks/useDisclosure";
import useLocalePath from "@/hooks/useLocalePath";

export default function MobileMenu({
  navItems,
  hasToken = false,
  onLogout,
  isLoggingOut = false,
}) {
  const { t, locale } = useTranslations();
  const pathname = usePathname();
  const buildLocalePath = useLocalePath();
  const { isOpen, open, close, setIsOpen } = useDisclosure(false);
  const isRtl = getDirection(locale) === "rtl";
  const panelSideClass = isRtl ? "rounded-r-3xl" : "rounded-l-3xl";

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, locale, setIsOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={open}
        className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-[#398141]/40 hover:text-[#398141]"
        aria-label="Open menu"
      >
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 6h16M4 12h16M4 18h16"
          ></path>
        </svg>
      </button>
      <Transition show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50 lg:hidden"
          onClose={close}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-in-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in-out duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              <div
                className={`pointer-events-none fixed inset-y-0 ${isRtl ? "left-0" : "right-0"} flex max-w-full ${isRtl ? "pr-10" : "pl-10"}`}
              >
                <Transition.Child
                  as={Fragment}
                  enter="transform transition ease-in-out duration-300 sm:duration-500"
                  enterFrom={isRtl ? "-translate-x-full" : "translate-x-full"}
                  enterTo="translate-x-0"
                  leave="transform transition ease-in-out duration-300 sm:duration-500"
                  leaveFrom="translate-x-0"
                  leaveTo={isRtl ? "-translate-x-full" : "translate-x-full"}
                >
                  <Dialog.Panel
                    className={`pointer-events-auto w-screen max-w-sm overflow-hidden ${panelSideClass}`}
                  >
                    <div className="flex h-full flex-col bg-[linear-gradient(180deg,_#f7faf7_0%,_#ffffff_35%)] shadow-2xl">
                      <div className="border-b border-slate-200/80 bg-white/95 px-4 pb-4 pt-5 backdrop-blur sm:px-6 supports-[backdrop-filter]:bg-white/85">
                        <div
                          className={`flex items-start justify-between ${isRtl ? "flex-row-reverse" : "flex-row"}`}
                        >
                          <Link
                            href={`/${locale}`}
                            className="flex items-center gap-3"
                            onClick={close}
                          >
                            <Image
                              src="/logo.svg"
                              alt="RhineFurat"
                              width={36}
                              height={36}
                              className="h-9 w-9"
                            />
                            <div>
                              <p className="text-lg font-semibold tracking-tight text-slate-900">
                                RhineFurat
                              </p>
                              <p className="text-xs text-slate-500">
                                {t('nav.services')}
                              </p>
                            </div>
                          </Link>
                          <div className={`flex h-7 items-center ${isRtl ? "ml-3" : "mr-3"}`}>
                            <button
                              type="button"
                              className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:border-[#398141]/40 hover:text-[#398141]"
                              onClick={close}
                              aria-label="Close panel"
                            >
                              <span className="sr-only">Close panel</span>
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M6 6l12 12M18 6l-12 12"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-5">
                        <nav className="space-y-3 text-sm font-medium">
                          {navItems.map((item) =>
                            item.children ? (
                              <details
                                key={item.key}
                                className="group rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm transition hover:border-[#398141]/30"
                              >
                                <summary className="flex cursor-pointer list-none items-center justify-between text-slate-800">
                                  <span>{t(`nav.${item.key}`)}</span>
                                  <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                    className="transition group-open:rotate-180"
                                  >
                                    <path
                                      d="m6 9 6 6 6-6"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </summary>
                                <div className="mt-3 space-y-2 text-sm text-slate-600 ps-4">
                                  {item.children.map((child, index) => {
                                    const label =
                                      typeof child?.title === 'string' && child.title.trim()
                                        ? child.title.trim()
                                        : t(`nav.${item.key}Menu.${child?.key}`);
                                    const technologies = Array.isArray(child?.technology)
                                      ? child.technology.filter(
                                          (tech) =>
                                            typeof tech?.title === 'string' && tech.title.trim()
                                        )
                                      : [];
                                    const childKey =
                                      child?.id ?? child?.slug ?? child?.title ?? child?.key ?? index;

                                    return (
                                      <div key={childKey}>
                                        <Link
                                          href="#"
                                          className="block w-full rounded-lg px-2 py-2 text-start transition hover:bg-[#398141]/10 hover:text-[#398141]"
                                          onClick={close}
                                        >
                                          {label}
                                        </Link>
                                        {technologies.length ? (
                                          <ul className="mt-1 space-y-1 ps-4 text-xs text-slate-500">
                                            {technologies.map((tech, techIndex) => {
                                              const techKey =
                                                tech?.id ?? tech?.slug ?? tech?.title ?? techIndex;
                                              return <li key={techKey}>{tech.title}</li>;
                                            })}
                                          </ul>
                                        ) : null}
                                      </div>
                                    );
                                  })}
                                </div>
                              </details>
                            ) : (
                              <Link
                                key={item.key}
                                href="#"
                                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-slate-800 shadow-sm transition hover:border-[#398141]/40 hover:text-[#398141]"
                                onClick={close}
                              >
                                {t(`nav.${item.key}`)}
                              </Link>
                            )
                          )}
                        </nav>

                        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                            {t('nav.language')}
                          </p>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            {locales.map((value) => (
                              <Link
                                key={value}
                                href={buildLocalePath(value)}
                                className="rounded-full border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:border-[#398141]/40 hover:text-[#398141]"
                                onClick={close}
                              >
                                {localeLabels[value]}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-200/80 bg-white/90 px-6 py-5">
                        <Link
                          href={`/${locale}#contact`}
                          className="mb-4 inline-flex w-full items-center justify-center rounded-full bg-[#398141] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#398141]/25 transition hover:bg-[#2f6a35]"
                          onClick={close}
                        >
                          {t("nav.contact")}
                        </Link>
                        {hasToken ? (
                          <button
                            type="button"
                            className="mb-4 inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-600 transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                            onClick={() => {
                              onLogout?.();
                              close();
                            }}
                            disabled={isLoggingOut}
                          >
                            {isLoggingOut
                              ? t("auth.nav.loggingOut")
                              : t("auth.nav.logout")}
                          </button>
                        ) : (
                          <div className="mb-4 grid gap-2">
                            <Link
                              href={`/${locale}/login`}
                              className="inline-flex w-full items-center justify-center rounded-full bg-[#398141] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#398141]/20 transition hover:bg-[#398141]/90"
                              onClick={close}
                            >
                              {t("auth.nav.login")}
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}
