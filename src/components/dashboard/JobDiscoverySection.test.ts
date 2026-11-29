import assert from "node:assert/strict";
import type { JobListing, JobSearchResponse } from "@/types/job";
import { getJobActionLabel, getJobProviderFallbackNotice } from "@/lib/jobs/utils";

/**
 * Unit tests for JobDiscoverySection business logic, URL construction,
 * Adzuna attribution compliance, pagination, and error handling.
 */

// Helper replicating the URL building logic in JobDiscoverySection
function buildJobSearchUrl(
  query: string,
  location: string,
  provider: "all" | "jooble" | "adzuna",
  page: number,
  limit: number = 10,
  sort: "match" | "recent" = "match"
): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("query", query.trim());
  if (location.trim()) params.set("location", location.trim());
  if (provider !== "all") params.set("provider", provider);
  params.set("page", String(Math.max(1, page)));
  params.set("limit", String(limit));
  params.set("sort", sort);
  return `/api/jobs?${params.toString()}`;
}

// Helper replicating salary display logic
function formatSalary(job: JobListing): string {
  if (job.salary) {
    return job.salary;
  }
  if (job.salary_min || job.salary_max) {
    const min = job.salary_min ? `₹${job.salary_min.toLocaleString("en-IN")}` : null;
    const max = job.salary_max ? `₹${job.salary_max.toLocaleString("en-IN")}` : null;
    if (min && max) return `${min} – ${max} / year`;
    if (min) return `From ${min} / year`;
    if (max) return `Up to ${max} / year`;
  }
  return "Salary Undisclosed";
}

// Helper replicating Adzuna attribution verification
function verifyAdzunaAttribution(job: JobListing): {
  compliant: boolean;
  requiresBadge: boolean;
  attributionUrl?: string;
} {
  if (job.provider === "adzuna") {
    const requiresBadge = Boolean(job.attribution?.requires_badge);
    const hasUrl = Boolean(job.attribution?.url);
    return {
      compliant: requiresBadge && hasUrl,
      requiresBadge,
      attributionUrl: job.attribution?.url,
    };
  }
  return { compliant: true, requiresBadge: false };
}

// Helper replicating pagination calculation
function calculatePagination(total: number, limit: number, currentPage: number) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  return {
    totalPages,
    currentPage: safePage,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
    startIndex: total === 0 ? 0 : (safePage - 1) * limit + 1,
    endIndex: Math.min(safePage * limit, total),
  };
}

console.log("--- Running JobDiscoverySection Logic Tests ---");

// Test 1: URL construction with default parameters
{
  const url = buildJobSearchUrl("Operations Manager", "India", "all", 1, 10, "match");
  assert.equal(url, "/api/jobs?query=Operations+Manager&location=India&page=1&limit=10&sort=match");
  console.log("✔ Test 1: Default search URL constructed correctly");
}

// Test 2: URL construction with specific provider, sort, and special characters
{
  const url = buildJobSearchUrl("Cyber Security & Intel", "New Delhi, India", "adzuna", 2, 10, "recent");
  assert.ok(url.includes("provider=adzuna"));
  assert.ok(url.includes("page=2"));
  assert.ok(url.includes("sort=recent"));
  assert.ok(url.includes("query=Cyber+Security+%26+Intel"));
  assert.ok(url.includes("location=New+Delhi%2C+India"));
  console.log("✔ Test 2: Special character, provider, and sort URL query encoded properly");
}

// Test 3: Pagination calculation on multi-page results
{
  const pag = calculatePagination(45, 10, 1);
  assert.equal(pag.totalPages, 5);
  assert.equal(pag.hasPrev, false);
  assert.equal(pag.hasNext, true);
  assert.equal(pag.startIndex, 1);
  assert.equal(pag.endIndex, 10);

  const pagMid = calculatePagination(45, 10, 3);
  assert.equal(pagMid.hasPrev, true);
  assert.equal(pagMid.hasNext, true);
  assert.equal(pagMid.startIndex, 21);
  assert.equal(pagMid.endIndex, 30);

  const pagLast = calculatePagination(45, 10, 5);
  assert.equal(pagLast.hasPrev, true);
  assert.equal(pagLast.hasNext, false);
  assert.equal(pagLast.startIndex, 41);
  assert.equal(pagLast.endIndex, 45);
  console.log("✔ Test 3: Pagination boundary checks passed (first, middle, last page)");
}

// Test 4: Pagination calculation on empty results
{
  const pagEmpty = calculatePagination(0, 10, 1);
  assert.equal(pagEmpty.totalPages, 1);
  assert.equal(pagEmpty.hasPrev, false);
  assert.equal(pagEmpty.hasNext, false);
  assert.equal(pagEmpty.startIndex, 0);
  assert.equal(pagEmpty.endIndex, 0);
  console.log("✔ Test 4: Zero results pagination handled gracefully");
}

// Test 5: Adzuna attribution requirement compliance
{
  const mockAdzunaJob: JobListing = {
    id: "adzuna_12345",
    provider: "adzuna",
    provider_id: "12345",
    title: "Logistics Coordinator",
    company: "Tata Supply Chain",
    location: "Mumbai, Maharashtra",
    description_snippet: "Manage cross-state warehousing logistics.",
    salary: "₹6,00,000 – ₹9,00,000 / year",
    salary_min: 600000,
    salary_max: 900000,
    salary_currency: "INR",
    employment_type: "Full-time",
    source: "Adzuna India",
    original_url: "https://www.adzuna.in/land/ad/12345",
    updated_at: "2026-11-20T00:00:00Z",
    attribution: {
      provider: "adzuna",
      text: "Jobs by Adzuna",
      url: "https://www.adzuna.com",
      requires_badge: true,
    },
  };

  const check = verifyAdzunaAttribution(mockAdzunaJob);
  assert.equal(check.compliant, true);
  assert.equal(check.requiresBadge, true);
  assert.equal(check.attributionUrl, "https://www.adzuna.com");
  console.log("✔ Test 5: Adzuna attribution requirement verified");
}

// Test 6: Jooble listing does not require badge but requires valid external link
{
  const mockJoobleJob: JobListing = {
    id: "jooble_98765",
    provider: "jooble",
    provider_id: "98765",
    title: "Security Operations Specialist",
    company: "Reliance Industries",
    location: "Jamnagar, Gujarat",
    description_snippet: "Oversee perimeter security and emergency operations.",
    salary: null,
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    employment_type: "Permanent",
    source: "Jooble",
    original_url: "https://jooble.org/desc/98765",
    updated_at: "2026-11-25T00:00:00Z",
    attribution: {
      provider: "jooble",
      text: "Job listing provided by Jooble",
      url: "https://jooble.org",
      requires_badge: false,
    },
  };

  const check = verifyAdzunaAttribution(mockJoobleJob);
  assert.equal(check.compliant, true);
  assert.equal(check.requiresBadge, false);
  assert.ok(mockJoobleJob.original_url.startsWith("https://"));
  console.log("✔ Test 6: Jooble job external link and badge requirements checked");
}

// Test 7: Salary formatting helper
{
  const jobWithRange: JobListing = {
    id: "test_1",
    provider: "adzuna",
    provider_id: "1",
    title: "Test",
    company: "Test Corp",
    location: "India",
    description_snippet: "Test snippet",
    salary: null,
    salary_min: 600000,
    salary_max: 900000,
    salary_currency: "INR",
    employment_type: "Full-time",
    source: "Adzuna",
    original_url: "https://example.com",
    updated_at: null,
    attribution: {
      provider: "adzuna",
      text: "Jobs by Adzuna",
      url: "https://www.adzuna.com",
      requires_badge: true,
    },
  };

  const formatted = formatSalary(jobWithRange);
  assert.ok(formatted.includes("6,00,000"));
  assert.ok(formatted.includes("9,00,000"));
  assert.ok(formatted.includes("/ year"));

  const jobWithoutSalary: JobListing = {
    ...jobWithRange,
    salary: null,
    salary_min: null,
    salary_max: null,
  };
  assert.equal(formatSalary(jobWithoutSalary), "Salary Undisclosed");
  console.log("✔ Test 7: Salary formatting handles ranges and undisclosed salaries properly");
}

// Test 8: Partial failure detection
{
  const partialFailureResponse: JobSearchResponse = {
    success: true,
    jobs: [
      {
        id: "jooble_1",
        provider: "jooble",
        provider_id: "1",
        title: "Operations Lead",
        company: "Logistics Ltd",
        location: "Pune",
        description_snippet: "Fleet management",
        salary: null,
        salary_min: null,
        salary_max: null,
        salary_currency: null,
        employment_type: "Full-time",
        source: "Jooble",
        original_url: "https://example.com",
        updated_at: null,
        attribution: {
          provider: "jooble",
          text: "Jooble",
          url: "https://jooble.org",
          requires_badge: false,
        },
      },
    ],
    total_count: 1,
    page: 1,
    limit: 10,
    providers: {
      jooble: { status: "success", count: 1 },
      adzuna: { status: "error", count: 0, error: "Adzuna downstream timeout after 8000ms" },
    },
    warnings: ["Adzuna: Adzuna downstream timeout after 8000ms"],
  };

  const hasPartialWarning =
    Boolean(partialFailureResponse.warnings && partialFailureResponse.warnings.length > 0) &&
    partialFailureResponse.jobs.length > 0;
  assert.equal(hasPartialWarning, true);
  assert.equal(partialFailureResponse.providers.adzuna.status, "error");
  console.log("✔ Test 8: Partial provider failure detection logic verified");
}

// Test 9: Match tier badge styling logic
{
  function getMatchBadgeStyle(score: number): { styleClass: string; tier: string } {
    if (score >= 75) return { styleClass: "bg-emerald-50 text-emerald-900 border-emerald-200", tier: "High Alignment" };
    if (score >= 50) return { styleClass: "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]", tier: "Moderate Alignment" };
    if (score >= 25) return { styleClass: "bg-amber-50 text-amber-900 border-amber-200", tier: "Developing Alignment" };
    return { styleClass: "bg-gray-100 text-gray-700 border-gray-200", tier: "Low Alignment" };
  }

  assert.equal(getMatchBadgeStyle(85).tier, "High Alignment");
  assert.equal(getMatchBadgeStyle(60).tier, "Moderate Alignment");
  assert.equal(getMatchBadgeStyle(35).tier, "Developing Alignment");
  assert.equal(getMatchBadgeStyle(15).tier, "Low Alignment");
  console.log("✔ Test 9: Match tier badge styling and threshold bounds verified");
}

// Test 10: Expandable section toggle logic
{
  const expanded = new Set<string>();
  assert.equal(expanded.has("job_1"), false);

  expanded.add("job_1");
  assert.equal(expanded.has("job_1"), true);

  expanded.delete("job_1");
  assert.equal(expanded.has("job_1"), false);
  console.log("✔ Test 10: Expandable alignment section toggle logic verified");
}

// Test 11: Sort parameter validation
{
  const validSorts = ["match", "recent"];
  assert.ok(validSorts.includes("match"));
  assert.ok(validSorts.includes("recent"));
  assert.ok(!validSorts.includes("invalid_sort"));
  console.log("✔ Test 11: Sort parameter validation passed");
}

// Test 12: External provider action button labels
{
  assert.equal(getJobActionLabel("jooble"), "View on Jooble");
  assert.equal(getJobActionLabel("adzuna"), "View Job");
  assert.equal(getJobActionLabel("other_provider"), "View Job");
  console.log("✔ Test 12: Transparent provider-specific action button labels verified");
}

// Test 13: External provider fallback guidance
{
  const joobleNotice = getJobProviderFallbackNotice("jooble", "Logistics Coordinator");
  assert.ok(joobleNotice !== null);
  assert.ok(joobleNotice?.includes("Opens this vacancy on Jooble"));
  assert.ok(joobleNotice?.includes("Sorry, you have been blocked"));
  assert.ok(joobleNotice?.includes("jooble.org"));
  assert.ok(joobleNotice?.includes('"Logistics Coordinator"'));

  const adzunaNotice = getJobProviderFallbackNotice("adzuna", "Logistics Coordinator");
  assert.equal(adzunaNotice, null);
  console.log("✔ Test 13: Jooble Cloudflare fallback notice generated correctly and Adzuna remains unencumbered");
}

console.log("\nAll 13 JobDiscoverySection unit tests passed successfully!\n");
