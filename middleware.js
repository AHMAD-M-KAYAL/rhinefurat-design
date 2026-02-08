import { NextResponse } from "next/server";
import {
  defaultLocale,
  getDirection,
  locales,
} from "./src/lib/i18n/config";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/favicon") ||
    /\.[\w]+$/.test(pathname);

  if (isPublicAsset) {
    return NextResponse.next();
  }

  if (pathname === "/appointment" || pathname === "/appointment/") {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", defaultLocale);
    requestHeaders.set("x-dir", getDirection(defaultLocale));

    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/${defaultLocale}/appointment`;

    return NextResponse.rewrite(rewriteUrl, {
      request: {
        headers: requestHeaders,
      },
    });
  }

  const pathnameLocale = locales.find(
    (locale) =>
      pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (!pathnameLocale) {
    return NextResponse.redirect(
      new URL(`/${defaultLocale}${pathname}`, request.url)
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", pathnameLocale);
  requestHeaders.set("x-dir", getDirection(pathnameLocale));

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!_next|assets|favicon.ico).*)"],
};
