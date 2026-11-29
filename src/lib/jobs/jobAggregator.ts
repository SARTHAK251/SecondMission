import type {
  JobListing,
  JobSearchParams,
  JobSearchResponse,
  ProviderStatus,
} from "@/types/job";
import { fetchJoobleJobs } from "./joobleAdapter";
import { fetchAdzunaJobs } from "./adzunaAdapter";
import { normalizeUrl, generateJobDeduplicationKey } from "./utils";

export interface AggregatorOptions {
  joobleKeyOverride?: string;
  adzunaCredsOverride?: { appId: string; appKey: string };
  customFetchJooble?: (params: JobSearchParams) => Promise<{ success: boolean; jobs: JobListing[]; total_count: number; error?: string }>;
  customFetchAdzuna?: (params: JobSearchParams) => Promise<{ success: boolean; jobs: JobListing[]; total_count: number; error?: string }>;
}

/**
 * Deduplicates an array of JobListing items using canonical URLs and composite title-company keys.
 */
export function deduplicateJobs(jobs: JobListing[]): JobListing[] {
  const seenUrls = new Set<string>();
  const seenKeys = new Set<string>();
  const unique: JobListing[] = [];

  for (const job of jobs) {
    const canonicalUrl = normalizeUrl(job.original_url);
    const compositeKey = generateJobDeduplicationKey(job.title, job.company, job.location);

    const isDuplicateUrl = canonicalUrl && canonicalUrl !== "#" && seenUrls.has(canonicalUrl);
    const isDuplicateKey = seenKeys.has(compositeKey);

    if (!isDuplicateUrl && !isDuplicateKey) {
      if (canonicalUrl && canonicalUrl !== "#") {
        seenUrls.add(canonicalUrl);
      }
      seenKeys.add(compositeKey);
      unique.push(job);
    }
  }

  return unique;
}

/**
 * Interleaves two arrays of job listings so that providers are represented balancedly.
 */
function interleaveJobs(listA: JobListing[], listB: JobListing[]): JobListing[] {
  const result: JobListing[] = [];
  const maxLen = Math.max(listA.length, listB.length);

  for (let i = 0; i < maxLen; i++) {
    if (i < listA.length) result.push(listA[i]);
    if (i < listB.length) result.push(listB[i]);
  }

  return result;
}

/**
 * Aggregates job search requests across Jooble and Adzuna.
 * Supports provider selection, deduplication, balanced interleaving, and independent partial-failure resilience.
 */
export async function searchJobsAggregated(
  params: JobSearchParams,
  options?: AggregatorOptions
): Promise<JobSearchResponse> {
  const targetProvider = params.provider || "all";
  const limit = params.limit && params.limit > 0 ? params.limit : 10;
  const page = params.page && params.page > 0 ? params.page : 1;

  const warnings: string[] = [];

  const joobleFetcher = options?.customFetchJooble ?? ((p) => fetchJoobleJobs(p, options?.joobleKeyOverride));
  const adzunaFetcher = options?.customFetchAdzuna ?? ((p) => fetchAdzunaJobs(p, options?.adzunaCredsOverride));

  let joobleStatus: ProviderStatus = { status: "skipped", count: 0 };
  let adzunaStatus: ProviderStatus = { status: "skipped", count: 0 };

  let joobleJobs: JobListing[] = [];
  let adzunaJobs: JobListing[] = [];
  let joobleTotal = 0;
  let adzunaTotal = 0;

  // Case 1: Jooble only
  if (targetProvider === "jooble") {
    const res = await joobleFetcher(params);
    if (res.success) {
      joobleStatus = { status: "success", count: res.jobs.length };
      joobleJobs = res.jobs;
      joobleTotal = res.total_count;
    } else {
      joobleStatus = { status: "error", count: 0, error: res.error };
      warnings.push(`Jooble: ${res.error || "Failed to retrieve listings."}`);
    }
  }

  // Case 2: Adzuna only
  else if (targetProvider === "adzuna") {
    const res = await adzunaFetcher(params);
    if (res.success) {
      adzunaStatus = { status: "success", count: res.jobs.length };
      adzunaJobs = res.jobs;
      adzunaTotal = res.total_count;
    } else {
      adzunaStatus = { status: "error", count: 0, error: res.error };
      warnings.push(`Adzuna: ${res.error || "Failed to retrieve listings."}`);
    }
  }

  // Case 3: Both providers (Concurrent fetch with partial failure isolation)
  else {
    const [joobleResult, adzunaResult] = await Promise.allSettled([
      joobleFetcher(params),
      adzunaFetcher(params),
    ]);

    // Handle Jooble outcome
    if (joobleResult.status === "fulfilled" && joobleResult.value.success) {
      joobleStatus = { status: "success", count: joobleResult.value.jobs.length };
      joobleJobs = joobleResult.value.jobs;
      joobleTotal = joobleResult.value.total_count;
    } else {
      const errMsg =
        joobleResult.status === "fulfilled"
          ? joobleResult.value.error || "Jooble query failed"
          : "Jooble service connection error";
      joobleStatus = { status: "error", count: 0, error: errMsg };
      warnings.push(`Jooble service notice: ${errMsg}`);
    }

    // Handle Adzuna outcome
    if (adzunaResult.status === "fulfilled" && adzunaResult.value.success) {
      adzunaStatus = { status: "success", count: adzunaResult.value.jobs.length };
      adzunaJobs = adzunaResult.value.jobs;
      adzunaTotal = adzunaResult.value.total_count;
    } else {
      const errMsg =
        adzunaResult.status === "fulfilled"
          ? adzunaResult.value.error || "Adzuna query failed"
          : "Adzuna service connection error";
      adzunaStatus = { status: "error", count: 0, error: errMsg };
      warnings.push(`Adzuna service notice: ${errMsg}`);
    }
  }

  // Combine and deduplicate
  const combinedRaw = interleaveJobs(adzunaJobs, joobleJobs);
  const deduplicated = deduplicateJobs(combinedRaw);
  const finalJobs = deduplicated.slice(0, limit);

  const combinedTotal = Math.max(joobleTotal + adzunaTotal, deduplicated.length);

  return {
    success: joobleStatus.status === "success" || adzunaStatus.status === "success",
    jobs: finalJobs,
    total_count: combinedTotal,
    page,
    limit,
    providers: {
      jooble: joobleStatus,
      adzuna: adzunaStatus,
    },
    warnings,
  };
}
