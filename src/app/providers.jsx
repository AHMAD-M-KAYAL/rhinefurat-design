"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
import { NavDataProvider } from "@/providers/NavDataProvider";
import { TranslationProvider } from "@/providers/TranslationProvider";

export function Providers({
  children,
  locale,
  messages,
  expertiseItems = [],
  serviceItems = [],
}) {
  const [queryClient] = useState(() => new QueryClient());
  const showDevtools = process.env.NODE_ENV === "development";

  return (
    <QueryClientProvider client={queryClient}>
      <NavDataProvider expertiseItems={expertiseItems} serviceItems={serviceItems}>
        <TranslationProvider locale={locale} messages={messages}>
          {children}
        </TranslationProvider>
      </NavDataProvider>
      {showDevtools ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  );
}
