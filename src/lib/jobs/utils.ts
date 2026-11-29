/**
 * Utility helpers for job listing normalization, HTML cleaning, and deduplication
 */

/**
 * Strips HTML tags and decodes standard HTML entities commonly found in job snippets.
 */
export function cleanHtml(html: string): string {
  if (!html) return "";

  return html
    // Replace breaks with spaces
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>/gi, " ")
    .replace(/<\/li>/gi, " ")
    // Strip all other HTML tags
    .replace(/<[^>]+>/g, " ")
    // Unescape common HTML entities
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&middot;/gi, "·")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, "/")
    // Condense whitespace
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes a URL for comparison and deduplication (strips query parameters, trailing slash, hashes).
 */
export function normalizeUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    // Remove typical tracking parameters
    const paramsToDelete = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref", "source"];
    paramsToDelete.forEach((p) => parsed.searchParams.delete(p));
    return `${parsed.origin}${parsed.pathname}`.replace(/\/$/, "").toLowerCase();
  } catch {
    return rawUrl.trim().toLowerCase().replace(/\/$/, "");
  }
}

/**
 * Normalizes title, company, and location to create a composite deduplication key.
 */
export function generateJobDeduplicationKey(
  title: string,
  company: string,
  location: string
): string {
  const normTitle = (title || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const normCompany = (company || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const normLoc = (location || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 15);
  return `${normTitle}::${normCompany}::${normLoc}`;
}

/**
 * Returns the transparent action button label based on the provider.
 * Jooble links go to Jooble-hosted job description pages.
 * Adzuna links go to Adzuna job details pages.
 */
export function getJobActionLabel(provider: string): string {
  if (provider === "jooble") {
    return "View on Jooble";
  }
  return "View Job";
}

/**
 * Fallback guidance for external job providers where security or anti-bot checks (e.g. Cloudflare)
 * may intercept direct navigation in certain browser or network environments.
 */
export function getJobProviderFallbackNotice(provider: string, jobTitle?: string): string | null {
  if (provider === "jooble") {
    const role = jobTitle ? `"${jobTitle}"` : "this job title";
    return `Opens this vacancy on Jooble. If Jooble's Cloudflare check displays "Sorry, you have been blocked", open the link in a standard/incognito browser tab or search for ${role} directly on jooble.org.`;
  }
  return null;
}

