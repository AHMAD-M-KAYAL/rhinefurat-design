"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "@/providers/TranslationProvider";
import useExpertiseNav from "@/hooks/useExpertiseNav";
import { buildNavItems } from "@/data/navigation";
import { getDirection } from "@/lib/i18n/config";
import {
  AUTH_EVENT,
  clearAuthStorage,
  getToken,
  isTokenExpired,
} from "@/lib/auth/auth-storage";
import { logoutUser } from "@/lib/auth/auth-api";
import NavLink from "./NavLink";
import NavMenu from "./NavMenu";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu from "./MobileMenu";

export default function Navbar() {
  const { locale, t } = useTranslations();
  const router = useRouter();
  const direction = getDirection(locale);
  const { data: expertiseChildren = [] } = useExpertiseNav(locale);
  const [hasToken, setHasToken] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navItems = useMemo(
    () => buildNavItems(expertiseChildren),
    [expertiseChildren]
  );

  const syncAuthState = useCallback(() => {
    const token = getToken();

    if (!token) {
      setHasToken(false);
      return;
    }

    if (isTokenExpired(token)) {
      setHasToken(false);
      return;
    }

    setHasToken(true);
  }, []);

  useEffect(() => {
    syncAuthState();

    if (typeof window === "undefined") {
      return undefined;
    }

    window.addEventListener("storage", syncAuthState);
    window.addEventListener(AUTH_EVENT, syncAuthState);

    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener(AUTH_EVENT, syncAuthState);
    };
  }, [syncAuthState]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch (error) {
      // Ignore logout failures; proceed with local cleanup.
    } finally {
      clearAuthStorage();
      setHasToken(false);
      setIsLoggingOut(false);
      router.push(`/${locale}`);
    }
  };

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
              <NavLink key={item.key} href="#">
                {t(`nav.${item.key}`)}
              </NavLink>
            )
          )}
        </nav>

        <div className="ms-auto flex items-center gap-3">
          <LanguageSwitcher />
          {hasToken ? (
            <button
              className="hidden cursor-pointer rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60 sm:inline-flex sm:px-5 sm:text-sm"
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? t("auth.nav.loggingOut") : t("auth.nav.logout")}
            </button>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href={`/${locale}/login`}
                className="rounded-full bg-[#398141] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#398141]/20 transition hover:bg-[#398141]/90 sm:px-5 sm:text-sm"
              >
                {t("auth.nav.login")}
              </Link>
            </div>
          )}
          <MobileMenu
            navItems={navItems}
            hasToken={hasToken}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
}




