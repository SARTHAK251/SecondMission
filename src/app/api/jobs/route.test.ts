import assert from "node:assert";
import { handleJobSearchRequest } from "./route";
import type { JobListing } from "@/types/job";

console.log("Starting SecondMission Job Search API route tests...\n");

type MockDbConfig = {
  user?: { id: string; email?: string } | null;
  authError?: any;
  profile?: any;
  profileError?: any;
};

/**
 * Creates a deterministic mock Supabase client for route integration testing.
 */
function createMockSupabase(config: MockDbConfig, querySpy?: { [key: string]: any[] }) {
  return {
    auth: {
      getUser: async () => ({
        data: { user: config.user ?? null },
        error: config.authError ?? null,
      }),
    },
    from: (table: string) => {
      const filters: Record<string, any> = {};

      const queryBuilder = {
        select: (_fields: string) => queryBuilder,
        eq: (col: string, val: any) => {
          filters[col] = val;
          if (querySpy) {
            querySpy[table] = querySpy[table] || [];
            querySpy[table].push({ col, val });
          }
          return queryBuilder;
        },
        maybeSingle: async () => {
          if (table === "veteran_profiles") {
            if (config.profileError) {
              return { data: null, error: config.profileError };
            }
            return { data: config.profile ?? null, error: null };
          }
          return { data: null, error: null };
        },
      };

      return queryBuilder;
    },
  };
}

const mockJob: JobListing = {
  id: "adzuna_test_1",
  provider: "adzuna",
  provider_id: "test_1",
  title: "Supply Chain Manager",
  company: "Consulture",
  location: "Mumbai",
  description_snippet: "Manage regional supplies.",
  salary: "₹ 10,00,000",
  salary_min: 1000000,
  salary_max: 1000000,
  salary_currency: "INR",
  employment_type: "Full-time",
  source: "Adzuna",
  original_url: "https://adzuna.in/ad/123",
  updated_at: "2026-11-28",
  attribution: {
    provider: "adzuna",
    text: "Jobs by Adzuna",
    url: "https://www.adzuna.com",
    requires_badge: true,
  },
};

// ============================================================================
// TEST 1: Unauthenticated request returns 401
// ============================================================================
async function testUnauthenticated() {
  const mockSupabase = createMockSupabase({
    user: null,
    authError: { message: "No active session" },
  });

  const req = new Request("http://localhost:3000/api/jobs");
  const res = await handleJobSearchRequest(req, mockSupabase);

  assert.strictEqual(res.status, 401);
  const data = await res.json();
  assert(data.error.includes("Unauthorized"));
  assert.strictEqual(
    res.headers.get("Cache-Control"),
    "private, no-cache, no-store, must-revalidate"
  );

  console.log("✓ Test 1 Passed: Unauthenticated request returns 401 with no-store headers.");
}

// ============================================================================
// TEST 2: Missing profile returns 404
// ============================================================================
async function testMissingProfile() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-1" },
    profile: null,
  });

  const req = new Request("http://localhost:3000/api/jobs");
  const res = await handleJobSearchRequest(req, mockSupabase);

  assert.strictEqual(res.status, 404);
  const data = await res.json();
  assert(data.error.includes("profile not found"));

  console.log("✓ Test 2 Passed: Missing profile returns 404.");
}

// ============================================================================
// TEST 3: Incomplete onboarding returns 400
// ============================================================================
async function testIncompleteOnboarding() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-1" },
    profile: {
      id: "prof-1",
      user_id: "user-1",
      onboarding_completed: false,
    },
  });

  const req = new Request("http://localhost:3000/api/jobs");
  const res = await handleJobSearchRequest(req, mockSupabase);

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("Onboarding profile is incomplete"));

  console.log("✓ Test 3 Passed: Incomplete onboarding returns 400.");
}

// ============================================================================
// TEST 4: Invalid query parameters rejected with 400
// ============================================================================
async function testInvalidQueryParams() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-1" },
    profile: {
      id: "prof-1",
      user_id: "user-1",
      onboarding_completed: true,
    },
  });

  // Invalid page: 0
  const reqInvalidPage = new Request("http://localhost:3000/api/jobs?page=0");
  const resInvalidPage = await handleJobSearchRequest(reqInvalidPage, mockSupabase);
  assert.strictEqual(resInvalidPage.status, 400);

  // Invalid limit: 100 (> 50)
  const reqInvalidLimit = new Request("http://localhost:3000/api/jobs?limit=100");
  const resInvalidLimit = await handleJobSearchRequest(reqInvalidLimit, mockSupabase);
  assert.strictEqual(resInvalidLimit.status, 400);

  // Invalid provider
  const reqInvalidProvider = new Request("http://localhost:3000/api/jobs?provider=linkedin");
  const resInvalidProvider = await handleJobSearchRequest(reqInvalidProvider, mockSupabase);
  assert.strictEqual(resInvalidProvider.status, 400);

  console.log("✓ Test 4 Passed: Out-of-bounds page, limit, and invalid provider rejected with 400.");
}

// ============================================================================
// TEST 5: Sensible profile defaults used when query/location omitted
// ============================================================================
async function testProfileDefaults() {
  let capturedParams: any = null;

  const mockSupabase = createMockSupabase({
    user: { id: "user-1" },
    profile: {
      id: "prof-1",
      user_id: "user-1",
      onboarding_completed: true,
      preferred_roles: ["Logistics Coordinator"],
      preferred_industries: ["Supply Chain"],
      preferred_location: "Bengaluru, Karnataka",
    },
  });

  const mockAggregatorOptions = {
    customFetchJooble: async (params: any) => {
      capturedParams = params;
      return { success: true, jobs: [mockJob], total_count: 1 };
    },
    customFetchAdzuna: async () => ({ success: true, jobs: [], total_count: 0 }),
  };

  const req = new Request("http://localhost:3000/api/jobs");
  const res = await handleJobSearchRequest(req, mockSupabase, mockAggregatorOptions);

  assert.strictEqual(res.status, 200);
  assert(capturedParams);
  // Default query should be veteran's preferred role
  assert.strictEqual(capturedParams.query, "Logistics Coordinator");
  // Default location should be veteran's preferred location
  assert.strictEqual(capturedParams.location, "Bengaluru, Karnataka");

  console.log("✓ Test 5 Passed: Profile preferred roles and location used as sensible query defaults.");
}

// ============================================================================
// TEST 6: User data isolation (strictly scoped to user.id)
// ============================================================================
async function testUserIsolation() {
  const querySpy: Record<string, any[]> = {};
  const authenticatedUserId = "veteran-user-999";

  const mockSupabase = createMockSupabase(
    {
      user: { id: authenticatedUserId },
      profile: {
        id: "prof-999",
        user_id: authenticatedUserId,
        onboarding_completed: true,
      },
    },
    querySpy
  );

  const mockAggregatorOptions = {
    customFetchJooble: async () => ({ success: true, jobs: [], total_count: 0 }),
    customFetchAdzuna: async () => ({ success: true, jobs: [], total_count: 0 }),
  };

  const req = new Request("http://localhost:3000/api/jobs?user_id=attacker_id");
  const res = await handleJobSearchRequest(req, mockSupabase, mockAggregatorOptions);

  assert.strictEqual(res.status, 200);

  const profileQueries = querySpy["veteran_profiles"];
  assert(profileQueries && profileQueries.length > 0);
  // Strictly authenticated user.id, attacker_id completely ignored
  assert.strictEqual(profileQueries[0].col, "user_id");
  assert.strictEqual(profileQueries[0].val, authenticatedUserId);

  console.log("✓ Test 6 Passed: Database query strictly scoped to authenticated user.id.");
}

// ============================================================================
// TEST 7: Successful search returns structured jobs with Adzuna attribution
// ============================================================================
async function testSuccessfulSearch() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-1" },
    profile: {
      id: "prof-1",
      user_id: "user-1",
      onboarding_completed: true,
    },
  });

  const mockAggregatorOptions = {
    customFetchJooble: async () => ({ success: true, jobs: [], total_count: 0 }),
    customFetchAdzuna: async () => ({ success: true, jobs: [mockJob], total_count: 1 }),
  };

  const req = new Request("http://localhost:3000/api/jobs?query=operations&location=Mumbai&limit=5");
  const res = await handleJobSearchRequest(req, mockSupabase, mockAggregatorOptions);

  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.strictEqual(data.success, true);
  assert.strictEqual(data.jobs.length, 1);
  assert.strictEqual(data.jobs[0].title, "Supply Chain Manager");
  assert.strictEqual(data.jobs[0].original_url, "https://adzuna.in/ad/123");

  // Adzuna attribution presence
  assert.strictEqual(data.jobs[0].attribution.provider, "adzuna");
  assert.strictEqual(data.jobs[0].attribution.requires_badge, true);
  assert(data.jobs[0].attribution.text.includes("Adzuna"));

  console.log("✓ Test 7 Passed: Successful response returns normalized jobs with mandatory attribution.");
}

async function runAll() {
  await testUnauthenticated();
  await testMissingProfile();
  await testIncompleteOnboarding();
  await testInvalidQueryParams();
  await testProfileDefaults();
  await testUserIsolation();
  await testSuccessfulSearch();

  console.log("\n=======================================================");
  console.log("ALL JOB SEARCH API ROUTE TESTS PASSED SUCCESSFULLY!");
  console.log("=======================================================");
}

runAll().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
