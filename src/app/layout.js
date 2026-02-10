import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { defaultLocale, getDirection, isSupportedLocale } from "@/lib/i18n/config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "RhineFurat",
  description: "RhineFurat platform for remote developers and teams.",
};

export const viewport = {
  themeColor: "#398141",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const requestHeaders = await headers();
  const headerLocale = requestHeaders.get("x-locale");
  const resolvedLocale = isSupportedLocale(headerLocale) ? headerLocale : defaultLocale;
  const direction = getDirection(resolvedLocale);

  return (
    <html lang={resolvedLocale} dir={direction}>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
