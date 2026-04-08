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
  const value = rawUrl.trim();
  if (!value) return value;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return value;
  }

  if (!GOOGLE_DRIVE_HOSTS.has(parsed.hostname)) {
    return value;
  }

  const fileId = extractGoogleDriveFileId(parsed);
  if (!fileId) return value;

  const resourceKey = parsed.searchParams.get("resourcekey");
  const resourceKeySuffix = resourceKey
    ? `&resourcekey=${encodeURIComponent(resourceKey)}`
    : "";

  return `https://drive.google.com/uc?export=view&id=${encodeURIComponent(fileId)}${resourceKeySuffix}`;
}

export function normalizeImagesInHtml(html: string): string {
  if (!html) return html;

  return html.replace(
    /(<img\b[^>]*\bsrc=["'])([^"']+)(["'][^>]*>)/gi,
    (_match, before, src, after) =>
      `${before}${toEmbeddableImageUrl(src)}${after}`
  );
}
