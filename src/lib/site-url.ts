const FALLBACK_SITE_URL = "http://localhost:3000";

export function getSiteUrl() {
  const candidate = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_HOST_URL || FALLBACK_SITE_URL;
  try {
    const url = new URL(candidate.includes("://") ? candidate : (candidate.startsWith("localhost") ? "http://" : "https://") + candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.origin : FALLBACK_SITE_URL;
  } catch {
    return FALLBACK_SITE_URL;
  }
}
