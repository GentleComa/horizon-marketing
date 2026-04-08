const GOOGLE_DRIVE_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
  "www.drive.google.com",
  "www.docs.google.com",
]);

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
  const value = rawUrl.trim();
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
