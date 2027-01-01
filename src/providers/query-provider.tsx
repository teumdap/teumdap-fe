"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
import { ServerUnavailableOverlay } from "@/components/common/server-unavailable-overlay";
import { shouldRetryQuery } from "@/lib/auth-session";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: shouldRetryQuery,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ServerUnavailableOverlay />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
