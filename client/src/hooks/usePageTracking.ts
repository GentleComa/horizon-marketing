import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { getSessionId, getExperimentVariant } from "@shared/analytics";

/**
 * Hook to track page views and time on page.
 * Automatically sends analytics data to the server on every route change.
 * Also captures UTM parameters from the URL query string.
 */
export function usePageTracking() {
  const [location] = useLocation();
  const trackPageView = trpc.analytics.trackPageView.useMutation();
  const updateTimeOnPage = trpc.analytics.updateTimeOnPage.useMutation();
  const pageViewIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    const sessionId = getSessionId();
    const experimentVariant = getExperimentVariant(location);

    startTimeRef.current = Date.now();

    // Extract UTM params from the current URL
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") ?? undefined;
    const utmMedium = params.get("utm_medium") ?? undefined;
    const utmCampaign = params.get("utm_campaign") ?? undefined;
    const utmContent = params.get("utm_content") ?? undefined;
    const utmTerm = params.get("utm_term") ?? undefined;

    trackPageView.mutate(
      {
        sessionId,
        path: location,
        referrer: document.referrer || undefined,
        userAgent: navigator.userAgent,
        experimentId: experimentVariant?.experimentId,
        variantId: experimentVariant?.variantId,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
      },
      {
        onSuccess: (data: { success: boolean; pageViewId: number }) => {
          pageViewIdRef.current = data.pageViewId;
        },
      }
    );

    const handleBeforeUnload = () => {
      if (pageViewIdRef.current) {
        const timeOnPage = Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        );
        const data = JSON.stringify({
          pageViewId: pageViewIdRef.current,
          timeOnPage,
        });
        navigator.sendBeacon("/api/analytics/time-on-page", data);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (pageViewIdRef.current) {
        const timeOnPage = Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        );
        updateTimeOnPage.mutate({
          pageViewId: pageViewIdRef.current,
          timeOnPage,
        });
      }
    };
  }, [location]);
}
