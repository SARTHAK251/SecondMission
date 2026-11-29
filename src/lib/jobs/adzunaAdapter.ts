import type { JobListing, JobSearchParams } from "@/types/job";
import { rawAdzunaResponseSchema, type RawAdzunaJob } from "@/types/job";
import { cleanHtml } from "./utils";

export interface AdzunaFetchResult {
  success: boolean;
  jobs: JobListing[];
  total_count: number;
  error?: string;
}

/**
 * Formats a clean, readable Indian currency salary representation if min or max is present.
 */
function formatAdzunaSalary(min?: number | null, max?: number | null): string | null {
  if (min == null && max == null) return null;

  const fmt = (n: number) => `₹ ${n.toLocaleString("en-IN")}`;

  if (min != null && max != null) {
    if (min === max) return fmt(min);
    return `${fmt(min)} - ${fmt(max)}`;
  }
  if (min != null) return `From ${fmt(min)}`;
  if (max != null) return `Up to ${fmt(max)}`;
  return null;
}

/**
 * Maps Adzuna contract terms to a human-readable employment type label.
 */
function mapAdzunaEmploymentType(
  contractTime?: string | null,
  contractType?: string | null
): string | null {
  const parts: string[] = [];

  if (contractTime === "full_time") parts.push("Full-time");
  else if (contractTime === "part_time") parts.push("Part-time");

  if (contractType === "permanent") parts.push("Permanent");
  else if (contractType === "contract") parts.push("Contract");

  return parts.length > 0 ? parts.join(" • ") : null;
}

/**
 * Normalizes a raw Adzuna job item into the standard SecondMission JobListing type.
 * Ensures the mandatory Adzuna attribution metadata and link are attached.
 */
export function normalizeAdzunaJob(raw: RawAdzunaJob): JobListing {
  const cleanTitle = cleanHtml(raw.title) || "Untitled Role";
  const cleanCompany = cleanHtml(raw.company?.display_name || "") || "Direct Employer";
  const cleanLocation = cleanHtml(raw.location?.display_name || "") || "India";
  const cleanSnippet = cleanHtml(raw.description);

  const formattedSalary = formatAdzunaSalary(raw.salary_min, raw.salary_max);
  const employmentType = mapAdzunaEmploymentType(raw.contract_time, raw.contract_type);

  return {
    id: `adzuna_${raw.id}`,
    provider: "adzuna",
    provider_id: String(raw.id),
    title: cleanTitle,
    company: cleanCompany,
    location: cleanLocation,
    description_snippet: cleanSnippet,
    salary: formattedSalary,
    salary_min: raw.salary_min ?? null,
    salary_max: raw.salary_max ?? null,
    salary_currency: raw.salary_min != null || raw.salary_max != null ? "INR" : null,
    employment_type: employmentType,
    source: raw.category?.label ? cleanHtml(raw.category.label) : "Adzuna",
    original_url: raw.redirect_url || "#",
    updated_at: raw.created || null,
    attribution: {
      provider: "adzuna",
      text: "Jobs by Adzuna",
      url: "https://www.adzuna.com",
      logo_url: "https://static.adzuna.com/enterprise/assets/adzuna-logo.png",
      requires_badge: true,
    },
  };
}

/**
 * Server-side adapter for fetching and normalizing jobs from the Adzuna API for India ('in').
 * Keeps credentials server-side and attaches required Adzuna attribution metadata.
 */
export async function fetchAdzunaJobs(
  params: JobSearchParams,
  credsOverride?: { appId: string; appKey: string }
): Promise<AdzunaFetchResult> {
  const appId = credsOverride?.appId ?? process.env.ADZUNA_APP_ID;
  const appKey = credsOverride?.appKey ?? process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    return {
      success: false,
      jobs: [],
      total_count: 0,
      error: "Adzuna API credentials are not configured on this server.",
    };
  }

  const page = params.page && params.page > 0 ? params.page : 1;
  const resultsPerPage = params.limit && params.limit > 0 ? Math.min(params.limit, 50) : 10;
  const what = encodeURIComponent((params.query || "operations").trim());
  const where = encodeURIComponent((params.location || "India").trim());

  const url = `https://api.adzuna.com/v1/api/jobs/in/search/${page}?app_id=${appId}&app_key=${appKey}&what=${what}&where=${where}&results_per_page=${resultsPerPage}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "SecondMission/1.0",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        success: false,
        jobs: [],
        total_count: 0,
        error: `Adzuna API returned HTTP error ${res.status}.`,
      };
    }

    const json = await res.json().catch(() => null);
    if (!json) {
      return {
        success: false,
        jobs: [],
        total_count: 0,
        error: "Invalid JSON response received from Adzuna API.",
      };
    }

    const parseResult = rawAdzunaResponseSchema.safeParse(json);
    if (!parseResult.success) {
      return {
        success: false,
        jobs: [],
        total_count: 0,
        error: "Adzuna response did not match expected schema.",
      };
    }

    const { count, results } = parseResult.data;
    const normalizedJobs = results.map(normalizeAdzunaJob);

    return {
      success: true,
      jobs: normalizedJobs,
      total_count: count,
    };
  } catch (err: any) {
    return {
      success: false,
      jobs: [],
      total_count: 0,
      error: "Network error while connecting to Adzuna API.",
    };
  }
}
