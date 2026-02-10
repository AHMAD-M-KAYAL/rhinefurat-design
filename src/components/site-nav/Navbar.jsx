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
      className="sticky top-0 z-50 border-b border-[#e2e8e4] bg-white/95 text-[#0f1a14] backdrop-blur supports-[backdrop-filter]:bg-white/85"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-8 px-6 py-3.5">
        <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/logo.svg"
            alt="RhineFurat"
            width={36}
            height={36}
            className="h-9 w-9"
            priority
          />
          <span className="text-xl font-semibold tracking-tight text-[#0f1a14]">
            RhineFurat
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 text-sm font-medium lg:flex">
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
          <Link
            href={`/${locale}#contact`}
            className="hidden rounded-lg border border-[#398141]/20 px-4 py-2 text-sm font-medium text-[#2d6833] transition hover:border-[#398141]/40 hover:bg-[#398141]/5 lg:inline-flex"
          >
            {t("nav.contact")}
          </Link>
          <LanguageSwitcher />
          <div className="hidden items-center gap-2 sm:flex">
            {hasToken ? (
              <Link
                href={`/${locale}/profile`}
                className="hidden rounded-lg bg-[#398141] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#2d6833] lg:inline-flex"
              >
                {t("nav.settings")}
              </Link>
            ) : (
              <Link
                href={`/${locale}/login`}
                className="rounded-lg bg-[#398141] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#2d6833]"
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
