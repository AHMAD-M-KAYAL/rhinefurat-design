"use client";

import { useMemo, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "@/providers/TranslationProvider";
import { useNavData } from "@/providers/NavDataProvider";
import { buildNavItems } from "@/data/navigation";
import { getDirection } from "@/lib/i18n/config";
import {
  AUTH_EVENT,
  getToken,
  isTokenExpired,
} from "@/lib/auth/auth-storage";
import NavLink from "./NavLink";
import NavMenu from "./NavMenu";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu from "./MobileMenu";

function subscribeAuthState(onStoreChange) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(AUTH_EVENT, handler);

  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(AUTH_EVENT, handler);
  };
}

function getAuthSnapshot() {
  const token = getToken();
  return Boolean(token && !isTokenExpired(token));
}

function getAuthServerSnapshot() {
  return false;
}

export default function Navbar({ expertiseItems, serviceItems }) {
  const { locale, t } = useTranslations();
  const { expertiseItems: navExpertiseItems, serviceItems: navServiceItems } =
    useNavData();
  const direction = getDirection(locale);
  const hasToken = useSyncExternalStore(
    subscribeAuthState,
    getAuthSnapshot,
    getAuthServerSnapshot
  );
  const expertiseItemsState = useMemo(
    () => (Array.isArray(expertiseItems) ? expertiseItems : navExpertiseItems),
    [expertiseItems, navExpertiseItems]
  );
  const serviceItemsState = useMemo(
    () => (Array.isArray(serviceItems) ? serviceItems : navServiceItems),
    [serviceItems, navServiceItems]
  );
  const navItems = useMemo(
    () => buildNavItems(locale, expertiseItemsState, serviceItemsState),
    [expertiseItemsState, locale, serviceItemsState]
  );

  return (
    <header
      dir={direction}
      className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 text-slate-900 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/80"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4">
        <Link href={`/${locale}`} className="flex items-center gap-3">
          <Image
            src="/logo.svg"
            alt="RhineFurat"
            width={40}
            height={40}
            className="h-10 w-10"
            priority
          />
          <span className="text-2xl font-semibold tracking-tight">
            RhineFurat
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-6 text-sm font-medium lg:flex">
          <Link
            href={`/${locale}#contact`}
            className="rounded-full border border-[#398141]/20 bg-[#398141]/10 px-4 py-2 text-xs font-semibold text-[#2f6a35] transition hover:bg-[#398141]/15 sm:px-5 sm:text-sm"
          >
            {t("nav.contact")}
          </Link>
            {navItems.map((item) =>
              item.children ? (
                <NavMenu key={item.key} item={item} />
              ) : (
                <NavLink key={item.key} href={item.href || "#"}>
                  {t(`nav.${item.key}`)}
                </NavLink>
              )
            )}
        </nav>

        <div className="ms-auto flex items-center gap-3">
          <LanguageSwitcher />
          <div className="hidden items-center gap-2 sm:flex">
            {hasToken ? (
              <Link
                href={`/${locale}/profile`}
                className="hidden rounded-full bg-[#398141] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#398141]/20 transition hover:bg-[#398141]/90 lg:inline-flex sm:px-5 sm:text-sm"
              >
                {t("nav.settings")}
              </Link>
            ) : (
              <Link
                href={`/${locale}/login`}
                className="rounded-full bg-[#398141] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#398141]/20 transition hover:bg-[#398141]/90 sm:px-5 sm:text-sm"
              >
                {t("auth.nav.login")}
              </Link>
            )}
          </div>
          <MobileMenu navItems={navItems} hasToken={hasToken} />
        </div>
      </div>
    </header>
  );
}
