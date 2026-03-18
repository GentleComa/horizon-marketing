import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { getSessionId, getExperimentVariant } from "@shared/analytics";

/**
 * Hook to track page views and time on page
 * Automatically sends analytics data to the server
 */
export function usePageTracking() {
  const [location] = useLocation();
  const trackPageView = trpc.analytics.trackPageView.useMutation();
  const updateTimeOnPage = trpc.analytics.updateTimeOnPage.useMutation();
  const pageViewIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    // Track page view on mount and location change
    const sessionId = getSessionId();
    const experimentVariant = getExperimentVariant(location);

    startTimeRef.current = Date.now();

    trackPageView.mutate(
      {
        sessionId,
        path: location,
        referrer: document.referrer || undefined,
        userAgent: navigator.userAgent,
        experimentId: experimentVariant?.experimentId,
        variantId: experimentVariant?.variantId,
      },
      {
        onSuccess: (data: { success: boolean; pageViewId: number }) => {
          pageViewIdRef.current = data.pageViewId;
        },
      }
    );

    // Update time on page when user leaves
    const handleBeforeUnload = () => {
      if (pageViewIdRef.current) {
        const timeOnPage = Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        );
        // Use sendBeacon for reliability during page unload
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
      // Also update when component unmounts (navigation)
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
