const GOOGLE_DRIVE_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
  "www.drive.google.com",
  "www.docs.google.com",
]);
const FEATURED_IMAGE_POSITION_KEY = "sa-pos";
const DEFAULT_POSITION = { x: 50, y: 50 };

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function extractGoogleDriveFileId(url: URL): string | null {
  const parts = url.pathname.split("/").filter(Boolean);

  const fileIndex = parts.indexOf("file");
  if (fileIndex >= 0 && parts[fileIndex + 1] === "d" && parts[fileIndex + 2]) {
    return parts[fileIndex + 2];
  }

  const directId = url.searchParams.get("id");
  if (directId) return directId;

  return null;
}

export function toEmbeddableImageUrl(rawUrl: string): string {
  return getEmbeddableImageCandidates(rawUrl)[0] ?? rawUrl.trim();
}

export function toEmbeddableFeaturedImageUrl(rawUrl: string): string {
  const position = getFeaturedImagePosition(rawUrl);
  return setFeaturedImagePosition(toEmbeddableImageUrl(rawUrl), position);
}

export function normalizeFeaturedImageForSave(rawUrl: string): string | null {
  const value = rawUrl.trim();
  if (!value) return null;
  return toEmbeddableFeaturedImageUrl(value);
}

export function getFeaturedImagePosition(rawUrl: string): {
  x: number;
  y: number;
} {
  const value = rawUrl.trim();
  if (!value) return { ...DEFAULT_POSITION };

  try {
    const parsed = new URL(value);
    const hash = parsed.hash.startsWith("#")
      ? parsed.hash.slice(1)
      : parsed.hash;
    const params = new URLSearchParams(hash);
    const encoded = params.get(FEATURED_IMAGE_POSITION_KEY);
    if (!encoded) return { ...DEFAULT_POSITION };
    const [xRaw, yRaw] = encoded.split(",");
    const x = Number(xRaw);
    const y = Number(yRaw);
    return { x: clampPercent(x), y: clampPercent(y) };
  } catch {
    return { ...DEFAULT_POSITION };
  }
}

export function setFeaturedImagePosition(
  rawUrl: string,
  position: { x: number; y: number }
): string {
  const value = rawUrl.trim();
  if (!value) return value;

  try {
    const parsed = new URL(value);
    const hash = parsed.hash.startsWith("#")
      ? parsed.hash.slice(1)
      : parsed.hash;
    const params = new URLSearchParams(hash);
    params.set(
      FEATURED_IMAGE_POSITION_KEY,
      `${clampPercent(position.x)},${clampPercent(position.y)}`
    );
    parsed.hash = params.toString();
    return parsed.toString();
  } catch {
    return value;
  }
}

export function stripFeaturedImagePosition(rawUrl: string): string {
  const value = rawUrl.trim();
  if (!value) return value;

  try {
    const parsed = new URL(value);
    const hash = parsed.hash.startsWith("#")
      ? parsed.hash.slice(1)
      : parsed.hash;
    const params = new URLSearchParams(hash);
    params.delete(FEATURED_IMAGE_POSITION_KEY);
    parsed.hash = params.toString();
    return parsed.toString();
  } catch {
    return value;
  }
}

export function addImageCacheBuster(rawUrl: string): string {
  const value = rawUrl.trim();
  if (!value) return value;

  try {
    const parsed = new URL(value);
    parsed.searchParams.set("cb", String(Date.now()));
    return parsed.toString();
  } catch {
    return value;
  }
}

export function getEmbeddableImageCandidates(rawUrl: string): string[] {
  const value = stripFeaturedImagePosition(rawUrl).trim();
  if (!value) return [];

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return [value];
  }

  if (!GOOGLE_DRIVE_HOSTS.has(parsed.hostname)) {
    return [value];
  }

  const fileId = extractGoogleDriveFileId(parsed);
  if (!fileId) return [value];

  const resourceKey = parsed.searchParams.get("resourcekey");
  const cacheBuster = parsed.searchParams.get("cb");
  const resourceKeySuffix = resourceKey
    ? `&resourcekey=${encodeURIComponent(resourceKey)}`
    : "";
  const cacheBusterSuffix = cacheBuster
    ? `&cb=${encodeURIComponent(cacheBuster)}`
    : "";
  const cacheBusterQuery = cacheBuster
    ? `?cb=${encodeURIComponent(cacheBuster)}`
    : "";
  const encodedId = encodeURIComponent(fileId);

  return [
    // Preferred modern endpoint for rendering images directly.
    `https://lh3.googleusercontent.com/d/${encodedId}=w2000${cacheBusterQuery}`,
    // Fallback: Drive thumbnail endpoint.
    `https://drive.google.com/thumbnail?id=${encodedId}&sz=w2000${cacheBusterSuffix}`,
    // Fallback:usercontent download endpoint.
    `https://drive.usercontent.google.com/download?id=${encodedId}&export=view&authuser=0${resourceKeySuffix}${cacheBusterSuffix}`,
    // Legacy endpoint still works for some files.
    `https://drive.google.com/uc?export=view&id=${encodedId}${resourceKeySuffix}${cacheBusterSuffix}`,
    value,
  ];
}

export function normalizeImagesInHtml(html: string): string {
  if (!html) return html;

  return html.replace(
    /(<img\b[^>]*\bsrc=["'])([^"']+)(["'][^>]*>)/gi,
    (_match, before, src, after) =>
      `${before}${toEmbeddableImageUrl(src)}${after}`
  );
}
