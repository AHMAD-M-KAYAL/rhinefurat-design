"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
import { TranslationProvider } from "@/providers/TranslationProvider";

export function Providers({ children, locale, messages }) {
  const [queryClient] = useState(() => new QueryClient());
  const showDevtools = process.env.NODE_ENV === "development";

  return (
    <QueryClientProvider client={queryClient}>
      <TranslationProvider locale={locale} messages={messages}>
        {children}
      </TranslationProvider>
      {showDevtools ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  );
}
