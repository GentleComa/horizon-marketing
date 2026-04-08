import path from "path";

function normalizeRoute(route: string): string {
  const trimmed = route.trim();
  if (!trimmed) return "/";

  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (withLeadingSlash === "/") return "/";

  return withLeadingSlash.replace(/\/+$/, "");
}

export function extractBlogRoutesFromHtml(
  html: string,
  limit: number
): string[] {
  const matches = html.match(/href=["'](\/blog\/[^"'?#\s]+)["']/gi) ?? [];
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const match of matches) {
    const hrefMatch = match.match(/href=["']([^"']+)["']/i);
    const href = hrefMatch?.[1];
    if (!href) continue;
    if (href === "/blog") continue;

    const route = normalizeRoute(href);
    if (route.split("/").length < 3) continue;
    if (seen.has(route)) continue;

    seen.add(route);
    unique.push(route);
    if (unique.length >= limit) break;
  }

  return unique;
}

export function buildPrerenderRouteSet(
  staticRoutes: string[],
  discoveredBlogRoutes: string[]
): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();

  const add = (route: string) => {
    const normalized = normalizeRoute(route);
    if (seen.has(normalized)) return;
    seen.add(normalized);
    ordered.push(normalized);
  };

  staticRoutes.forEach(add);
  discoveredBlogRoutes.forEach(add);
  return ordered;
}

export function routeToOutputFile(
  distPublicDir: string,
  route: string
): string {
  const normalized = normalizeRoute(route);
  if (normalized === "/") {
    return path.join(distPublicDir, "index.html");
  }
  const withoutLeadingSlash = normalized.slice(1);
  return path.join(distPublicDir, withoutLeadingSlash, "index.html");
}
