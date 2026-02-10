"use client";

import { useEffect, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDirection } from "@/lib/i18n/config";
import { useTranslations } from "@/providers/TranslationProvider";
import useDisclosure from "@/hooks/useDisclosure";

export default function MobileMenu({
  navItems,
  hasToken = false,
}) {
  const { t, locale } = useTranslations();
  const pathname = usePathname();
  const { isOpen, open, close, setIsOpen } = useDisclosure(false);
  const isRtl = getDirection(locale) === "rtl";
  const panelSideClass = isRtl ? "rounded-r-3xl" : "rounded-l-3xl";
  const overviewLabel = t("nav.overview");

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, locale, setIsOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={open}
        className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-foreground/70 transition hover:border-primary/30 hover:bg-muted hover:text-primary"
        aria-label={t("nav.openMenu")}
      >
        <svg
          className="h-5 w-5"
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
            <div className="fixed inset-0 bg-foreground/30 backdrop-blur-sm" />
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
                    <div className="flex h-full flex-col bg-background shadow-2xl">
                      <div className="border-b border-border px-4 pb-4 pt-5 sm:px-6">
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
                              <p className="text-base font-semibold tracking-tight text-foreground">
                                RhineFurat
                              </p>
                              <p className="text-xs text-foreground/50">
                                {t('nav.services')}
                              </p>
                            </div>
                          </Link>
                          <div className={`flex h-7 items-center ${isRtl ? "ml-3" : "mr-3"}`}>
                            <button
                              type="button"
                              className="rounded-lg border border-border p-2 text-foreground/60 transition hover:border-primary/30 hover:bg-muted hover:text-primary"
                              onClick={close}
                              aria-label={t("nav.closeMenu")}
                            >
                              <span className="sr-only">{t("nav.closeMenu")}</span>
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
                        <nav className="space-y-2 text-sm font-medium">
                          {navItems.map((item) =>
                            item.children ? (
                              <details
                                key={item.key}
                                className="group rounded-xl border border-border px-4 py-3 transition hover:border-primary/30"
                              >
                                <summary className="flex cursor-pointer list-none items-center justify-between text-foreground">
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
                                <div className="mt-3 space-y-1 text-sm text-foreground/70 ps-4">
                                  {item.href && item.key !== "services" ? (
                                    <Link
                                      href={item.href}
                                      className="block w-full rounded-lg px-2 py-2 text-start font-semibold text-foreground transition hover:bg-primary-light hover:text-primary"
                                      onClick={close}
                                    >
                                      {`${overviewLabel} ${t(`nav.${item.key}`)}`.trim()}
                                    </Link>
                                  ) : null}
                                  {item.children.map((child, index) => {
                                    const label =
                                      typeof child?.title === 'string' && child.title.trim()
                                        ? child.title.trim()
                                        : t(`nav.${item.key}Menu.${child?.key}`);
                                    const technologiesSource = Array.isArray(child?.technologies)
                                      ? child.technologies
                                      : Array.isArray(child?.technology)
                                        ? child.technology
                                        : [];
                                    const technologies = technologiesSource.filter(
                                          (tech) =>
                                            typeof tech?.title === 'string' && tech.title.trim()
                                        );
                                    const childKey =
                                      child?.id ?? child?.slug ?? child?.title ?? child?.key ?? index;

                                    return (
                                      <div key={childKey}>
                                        <Link
                                          href={child?.href || item?.href || "#"}
                                          className="block w-full rounded-lg px-2 py-2 text-start transition hover:bg-primary-light hover:text-primary"
                                          onClick={close}
                                        >
                                          {label}
                                        </Link>
                                        {technologies.length ? (
                                          <ul className="mt-1 space-y-1 ps-4 text-xs text-foreground/50">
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
                                href={item.href || "#"}
                                className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-foreground transition hover:border-primary/30 hover:text-primary"
                                onClick={close}
                              >
                                {t(`nav.${item.key}`)}
                              </Link>
                            )
                          )}
                        </nav>

                      </div>

                      <div className="border-t border-border px-6 py-5">
                        <div className="flex flex-col gap-2">
                          <Link
                            href={`/${locale}#contact`}
                            className="inline-flex w-full items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-primary/30 hover:bg-primary-light"
                            onClick={close}
                          >
                            {t("nav.contact")}
                          </Link>
                          {hasToken ? (
                            <Link
                              href={`/${locale}/profile`}
                              className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dark"
                              onClick={close}
                            >
                              {t("nav.settings")}
                            </Link>
                          ) : (
                            <Link
                              href={`/${locale}/login`}
                              className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dark"
                              onClick={close}
                            >
                              {t("auth.nav.login")}
                            </Link>
                          )}
                        </div>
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
