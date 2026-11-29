import type { JobListing, JobSearchParams } from "@/types/job";
import { rawJoobleResponseSchema, type RawJoobleJob } from "@/types/job";
import { cleanHtml } from "./utils";

export interface JoobleFetchResult {
  success: boolean;
  jobs: JobListing[];
  total_count: number;
  error?: string;
}

/**
 * Normalizes a raw Jooble job item into the standard SecondMission JobListing type.
 */
export function normalizeJoobleJob(raw: RawJoobleJob): JobListing {
  const cleanTitle = cleanHtml(raw.title) || "Untitled Role";
  const cleanCompany = cleanHtml(raw.company || "") || "Direct Employer";
  const cleanLocation = cleanHtml(raw.location) || "India";
  const cleanSnippet = cleanHtml(raw.snippet);

  const rawSalary = raw.salary ? cleanHtml(raw.salary) : null;
  const isINR = rawSalary ? rawSalary.includes("₹") || rawSalary.toLowerCase().includes("inr") || rawSalary.toLowerCase().includes("lpa") : false;

  return {
    id: `jooble_${raw.id}`,
    provider: "jooble",
    provider_id: String(raw.id),
    title: cleanTitle,
    company: cleanCompany,
    location: cleanLocation,
    description_snippet: cleanSnippet,
    salary: rawSalary || null,
    salary_min: null,
    salary_max: null,
    salary_currency: isINR ? "INR" : null,
    employment_type: raw.type ? cleanHtml(raw.type) : null,
    source: raw.source ? cleanHtml(raw.source) : "Jooble",
    original_url: raw.link || "#",
    updated_at: raw.updated || null,
    attribution: {
      provider: "jooble",
      text: "Jobs via Jooble",
      url: "https://jooble.org",
      requires_badge: false,
    },
  };
}

/**
 * Server-side adapter for fetching and normalizing jobs from the Jooble API.
 * Keeps API keys strictly on the server and never returns raw secrets.
 */
export async function fetchJoobleJobs(
  params: JobSearchParams,
  apiKeyOverride?: string
): Promise<JoobleFetchResult> {
  const apiKey = apiKeyOverride ?? process.env.JOOBLE_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      jobs: [],
      total_count: 0,
      error: "Jooble API service is not configured on this server.",
    };
  }

  // Resolve base URL safely: ensure jooble.org/api gateway is targeted even if in.jooble.org was provided
  const rawBase = process.env.JOOBLE_API_BASE_URL || "https://jooble.org/api";
  const baseUrl = rawBase.includes("in.jooble.org")
    ? "https://jooble.org/api"
    : rawBase.replace(/\/$/, "");

  const endpoint = `${baseUrl}/${apiKey}`;

  const requestBody = {
    keywords: (params.query || "operations").trim(),
    location: (params.location || "India").trim(),
    page: params.page && params.page > 0 ? params.page : 1,
  };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "SecondMission/1.0",
      },
      body: JSON.stringify(requestBody),
      // Server-side cache control
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        success: false,
        jobs: [],
        total_count: 0,
        error: `Jooble API returned HTTP error ${res.status}.`,
      };
    }

    const json = await res.json().catch(() => null);
    if (!json) {
      return {
        success: false,
        jobs: [],
        total_count: 0,
        error: "Invalid JSON response received from Jooble API.",
      };
    }

    const parseResult = rawJoobleResponseSchema.safeParse(json);
    if (!parseResult.success) {
      return {
        success: false,
        jobs: [],
        total_count: 0,
        error: "Jooble response did not match expected schema.",
      };
    }

    const { totalCount, jobs } = parseResult.data;
    const normalizedJobs = jobs.map(normalizeJoobleJob);

    return {
      success: true,
      jobs: normalizedJobs,
      total_count: totalCount,
    };
  } catch (err: any) {
    return {
      success: false,
      jobs: [],
      total_count: 0,
      error: "Network error while connecting to Jooble API.",
    };
  }
}
