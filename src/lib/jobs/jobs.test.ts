import assert from "node:assert";
import { normalizeJoobleJob } from "./joobleAdapter";
import { normalizeAdzunaJob } from "./adzunaAdapter";
import { cleanHtml, normalizeUrl, generateJobDeduplicationKey } from "./utils";
import { deduplicateJobs, searchJobsAggregated } from "./jobAggregator";
import type { RawJoobleJob, RawAdzunaJob, JobListing } from "@/types/job";

console.log("Starting SecondMission Job Discovery unit tests...\n");

// ============================================================================
// TEST 1: HTML cleaning and entity decoding
// ============================================================================
{
  const dirty = "<b>Operations</b>&nbsp;Manager<br/>at Acme &amp; Sons&#39; Co.";
  const cleaned = cleanHtml(dirty);
  assert.strictEqual(cleaned, "Operations Manager at Acme & Sons' Co.");

  const empty = cleanHtml("");
  assert.strictEqual(empty, "");

  console.log("✓ Test 1 Passed: HTML tags and standard entities sanitized cleanly.");
}

// ============================================================================
// TEST 2: URL normalization
// ============================================================================
{
  const url1 = "https://example.com/jobs/view/123/?utm_source=google&ref=partner/";
  const url2 = "https://example.com/jobs/view/123";

  assert.strictEqual(normalizeUrl(url1), normalizeUrl(url2));
  console.log("✓ Test 2 Passed: URL normalization strips tracking tags and trailing slashes.");
}

// ============================================================================
// TEST 3: Jooble normalization
// ============================================================================
{
  const rawJooble: RawJoobleJob = {
    id: "jb-101",
    title: "Senior <b>Logistics</b> Manager",
    company: "Tata Logistics &amp; Freight",
    location: "Bengaluru, Karnataka",
    snippet: "Responsible for <b>fleet</b> movement and &quot;depot&quot; inventory.",
    salary: "₹ 1,200,000 - ₹ 1,800,000",
    source: "Foundit",
    type: "Full-time",
    link: "https://jooble.org/desc/12345",
    updated: "2026-11-28T10:00:00Z",
  };

  const normalized = normalizeJoobleJob(rawJooble);

  assert.strictEqual(normalized.id, "jooble_jb-101");
  assert.strictEqual(normalized.provider, "jooble");
  assert.strictEqual(normalized.provider_id, "jb-101");
  assert.strictEqual(normalized.title, "Senior Logistics Manager");
  assert.strictEqual(normalized.company, "Tata Logistics & Freight");
  assert.strictEqual(normalized.location, "Bengaluru, Karnataka");
  assert.strictEqual(normalized.description_snippet, 'Responsible for fleet movement and "depot" inventory.');
  assert.strictEqual(normalized.salary, "₹ 1,200,000 - ₹ 1,800,000");
  assert.strictEqual(normalized.salary_currency, "INR");
  assert.strictEqual(normalized.employment_type, "Full-time");
  assert.strictEqual(normalized.source, "Foundit");
  assert.strictEqual(normalized.original_url, "https://jooble.org/desc/12345");
  assert.strictEqual(normalized.attribution.provider, "jooble");
  assert.strictEqual(normalized.attribution.requires_badge, false);

  console.log("✓ Test 3 Passed: Jooble job item normalized with accurate types and preserved original URL.");
}

// ============================================================================
// TEST 4: Adzuna normalization & required attribution
// ============================================================================
{
  const rawAdzuna: RawAdzunaJob = {
    id: "adz-202",
    title: "Supply Chain Lead",
    description: "Manage <i>warehouse</i> logistics and regional distribution.",
    location: {
      display_name: "Mumbai, Maharashtra",
    },
    company: {
      display_name: "Reliance Logistics",
    },
    redirect_url: "https://www.adzuna.in/land/ad/99999",
    salary_min: 900000,
    salary_max: 1400000,
    contract_time: "full_time",
    contract_type: "permanent",
    category: {
      label: "Logistics & Warehouse Jobs",
    },
    created: "2026-11-28T14:30:00Z",
  };

  const normalized = normalizeAdzunaJob(rawAdzuna);

  assert.strictEqual(normalized.id, "adzuna_adz-202");
  assert.strictEqual(normalized.provider, "adzuna");
  assert.strictEqual(normalized.provider_id, "adz-202");
  assert.strictEqual(normalized.title, "Supply Chain Lead");
  assert.strictEqual(normalized.company, "Reliance Logistics");
  assert.strictEqual(normalized.location, "Mumbai, Maharashtra");
  assert.strictEqual(normalized.description_snippet, "Manage warehouse logistics and regional distribution.");
  assert(normalized.salary && normalized.salary.includes("9,00,000"));
  assert(normalized.salary && normalized.salary.includes("14,00,000"));
  assert.strictEqual(normalized.salary_min, 900000);
  assert.strictEqual(normalized.salary_max, 1400000);
  assert.strictEqual(normalized.salary_currency, "INR");
  assert.strictEqual(normalized.employment_type, "Full-time • Permanent");
  assert.strictEqual(normalized.original_url, "https://www.adzuna.in/land/ad/99999");

  // Adzuna attribution integrity check
  assert.strictEqual(normalized.attribution.provider, "adzuna");
  assert.strictEqual(normalized.attribution.requires_badge, true);
  assert(normalized.attribution.text.includes("Adzuna"));
  assert(normalized.attribution.url.includes("adzuna.com"));

  console.log("✓ Test 4 Passed: Adzuna job item normalized with mandatory attribution and salary formatting.");
}

// ============================================================================
// TEST 5: Deduplication by URL and composite key
// ============================================================================
{
  const jobA: JobListing = {
    id: "adzuna_1",
    provider: "adzuna",
    provider_id: "1",
    title: "Operations Manager",
    company: "Acme Corp",
    location: "Mumbai",
    description_snippet: "Desc A",
    salary: null,
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    employment_type: "Full-time",
    source: "Adzuna",
    original_url: "https://example.com/job/100?utm_source=adzuna",
    updated_at: null,
    attribution: { provider: "adzuna", text: "Jobs by Adzuna", url: "https://adzuna.com", requires_badge: true },
  };

  // Same canonical URL
  const jobB: JobListing = {
    ...jobA,
    id: "jooble_2",
    provider: "jooble",
    original_url: "https://example.com/job/100?ref=jooble/",
  };

  // Same title, company, location
  const jobC: JobListing = {
    ...jobA,
    id: "jooble_3",
    provider: "jooble",
    original_url: "https://different.com/job/300",
  };

  // Distinct job
  const jobD: JobListing = {
    ...jobA,
    id: "jooble_4",
    title: "Warehouse Lead",
    original_url: "https://different.com/job/400",
  };

  const deduplicated = deduplicateJobs([jobA, jobB, jobC, jobD]);

  assert.strictEqual(deduplicated.length, 2);
  assert.strictEqual(deduplicated[0].id, "adzuna_1");
  assert.strictEqual(deduplicated[1].id, "jooble_4");

  console.log("✓ Test 5 Passed: Cross-provider duplicates eliminated via canonical URL and composite keys.");
}

// ============================================================================
// TEST 6: Partial failure handling (Jooble succeeds, Adzuna fails)
// ============================================================================
async function testPartialFailureJoobleSucceeds() {
  const mockJoobleJob: JobListing = {
    id: "jooble_1",
    provider: "jooble",
    provider_id: "1",
    title: "Facilities Manager",
    company: "Apex India",
    location: "Delhi",
    description_snippet: "Manage daily operations.",
    salary: null,
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    employment_type: null,
    source: "Jooble",
    original_url: "https://jooble.org/1",
    updated_at: null,
    attribution: { provider: "jooble", text: "Jobs via Jooble", url: "https://jooble.org", requires_badge: false },
  };

  const res = await searchJobsAggregated(
    { query: "facilities", location: "Delhi", provider: "all" },
    {
      customFetchJooble: async () => ({ success: true, jobs: [mockJoobleJob], total_count: 1 }),
      customFetchAdzuna: async () => ({ success: false, jobs: [], total_count: 0, error: "HTTP 503 Service Unavailable" }),
    }
  );

  assert.strictEqual(res.success, true);
  assert.strictEqual(res.jobs.length, 1);
  assert.strictEqual(res.jobs[0].id, "jooble_1");
  assert.strictEqual(res.providers.jooble.status, "success");
  assert.strictEqual(res.providers.adzuna.status, "error");
  assert(res.warnings.length > 0);
  assert(res.warnings[0].includes("Adzuna"));

  console.log("✓ Test 6 Passed: Jooble succeeds while Adzuna fails -> returns Jooble listings + clear warning.");
}

// ============================================================================
// TEST 7: Partial failure handling (Adzuna succeeds, Jooble fails)
// ============================================================================
async function testPartialFailureAdzunaSucceeds() {
  const mockAdzunaJob: JobListing = {
    id: "adzuna_2",
    provider: "adzuna",
    provider_id: "2",
    title: "Operations Coordinator",
    company: "Godrej",
    location: "Pune",
    description_snippet: "Coordinate fleet schedules.",
    salary: null,
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    employment_type: null,
    source: "Adzuna",
    original_url: "https://adzuna.in/2",
    updated_at: null,
    attribution: { provider: "adzuna", text: "Jobs by Adzuna", url: "https://adzuna.com", requires_badge: true },
  };

  const res = await searchJobsAggregated(
    { query: "operations", location: "Pune", provider: "all" },
    {
      customFetchJooble: async () => ({ success: false, jobs: [], total_count: 0, error: "HTTP 429 Rate limit exceeded" }),
      customFetchAdzuna: async () => ({ success: true, jobs: [mockAdzunaJob], total_count: 1 }),
    }
  );

  assert.strictEqual(res.success, true);
  assert.strictEqual(res.jobs.length, 1);
  assert.strictEqual(res.jobs[0].id, "adzuna_2");
  assert.strictEqual(res.providers.adzuna.status, "success");
  assert.strictEqual(res.providers.jooble.status, "error");
  assert(res.warnings.length > 0);
  assert(res.warnings[0].includes("Jooble"));

  console.log("✓ Test 7 Passed: Adzuna succeeds while Jooble fails -> returns Adzuna listings + clear warning.");
}

// ============================================================================
// TEST 8: Both providers fail -> no fake jobs returned
// ============================================================================
async function testBothProvidersFail() {
  const res = await searchJobsAggregated(
    { query: "operations", provider: "all" },
    {
      customFetchJooble: async () => ({ success: false, jobs: [], total_count: 0, error: "Jooble API down" }),
      customFetchAdzuna: async () => ({ success: false, jobs: [], total_count: 0, error: "Adzuna API down" }),
    }
  );

  assert.strictEqual(res.success, false);
  assert.strictEqual(res.jobs.length, 0);
  assert.strictEqual(res.providers.jooble.status, "error");
  assert.strictEqual(res.providers.adzuna.status, "error");
  assert.strictEqual(res.warnings.length, 2);

  console.log("✓ Test 8 Passed: Both providers fail -> zero fabricated listings returned, honest errors reported.");
}

async function runAll() {
  await testPartialFailureJoobleSucceeds();
  await testPartialFailureAdzunaSucceeds();
  await testBothProvidersFail();

  console.log("\n=======================================================");
  console.log("ALL JOB DISCOVERY ADAPTER & AGGREGATOR TESTS PASSED!");
  console.log("=======================================================");
}

runAll().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
