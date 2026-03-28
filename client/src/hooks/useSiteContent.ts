import { trpc } from "@/lib/trpc";
import { SITE_CONTENT_DEFAULTS } from "@/lib/site-content-defaults";

/**
 * Returns editable content for a page, merging DB overrides over hardcoded defaults.
 * Falls back gracefully to defaults if DB is unavailable or returns nothing.
 *
 * Usage:
 *   const content = useSiteContent('home')
 *   <h1>{content['home.hero.headline']}</h1>
 */
export function useSiteContent(
  page: "home" | "about" | "features" | "pricing"
): Record<string, string> {
  const { data: dbValues } = trpc.siteContent.getByPage.useQuery(
    { page },
    { staleTime: 5 * 60 * 1000 } // 5-minute cache — fine for marketing pages
  );

  // Extract defaults for this page
  const defaults = Object.entries(SITE_CONTENT_DEFAULTS)
    .filter(([key]) => key.startsWith(`${page}.`))
    .reduce<Record<string, string>>(
      (acc, [key, block]) => ({ ...acc, [key]: block.defaultValue }),
      {}
    );

  return { ...defaults, ...(dbValues ?? {}) };
}
