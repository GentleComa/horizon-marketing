import { trpc } from "@/lib/trpc";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import superjson from "superjson";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();

/** Track in-flight refresh to avoid duplicate calls. */
let refreshPromise: Promise<boolean> | null = null;

/**
 * Attempt to refresh the access token using the refresh_token cookie.
 * Deduplicates concurrent calls.
 */
function attemptTokenRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await globalThis.fetch("/api/trpc/auth.refresh", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ json: null }),
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

/**
 * Custom fetch wrapper that intercepts 401 responses, attempts a token refresh,
 * and retries the original request once. If the refresh fails, the 401 propagates.
 */
async function fetchWithRefresh(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const response = await globalThis.fetch(input, {
    ...(init ?? {}),
    credentials: "include",
  });

  // Only attempt refresh for non-refresh requests to avoid infinite loops
  const url = typeof input === "string" ? input : input.toString();
  if (response.status === 401 && !url.includes("auth.refresh")) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      // Retry the original request with the new access token cookie
      return globalThis.fetch(input, {
        ...(init ?? {}),
        credentials: "include",
      });
    }
  }

  return response;
}

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch: fetchWithRefresh,
    }),
  ],
});

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </trpc.Provider>
  </HelmetProvider>
);
