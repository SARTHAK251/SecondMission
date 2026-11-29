import assert from "node:assert";
import { handleSkillGapRequest } from "./route";

console.log("Starting SecondMission Skill Gap API route tests...\n");

type MockDbConfig = {
  user?: { id: string; email?: string } | null;
  authError?: any;
  profile?: any;
  profileError?: any;
  translation?: any;
  translationError?: any;
};

/**
 * Creates a deterministic mock Supabase client to test all route branches
 * and verify strict user.id query scoping.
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
        order: (_col: string, _opts: any) => queryBuilder,
        limit: (_n: number) => queryBuilder,
        maybeSingle: async () => {
          if (table === "veteran_profiles") {
            if (config.profileError) {
              return { data: null, error: config.profileError };
            }
            return { data: config.profile ?? null, error: null };
          }
          if (table === "skill_translations") {
            if (config.translationError) {
              return { data: null, error: config.translationError };
            }
            return { data: config.translation ?? null, error: null };
          }
          return { data: null, error: null };
        },
      };

      return queryBuilder;
    },
  };
}

const mockRequest = new Request("http://localhost:3000/api/careers/operations-manager/skill-gap");

// ============================================================================
// TEST 1: Unauthenticated request returns 401
// ============================================================================
async function testUnauthenticated() {
  const mockSupabase = createMockSupabase({
    user: null,
    authError: { message: "Auth session missing" },
  });

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 401);
  const data = await res.json();
  assert(data.error.includes("Unauthorized"));
  assert.strictEqual(
    res.headers.get("Cache-Control"),
    "private, no-cache, no-store, must-revalidate"
  );
  console.log("✓ Test 1 Passed: Unauthenticated request returns 401 with no-store cache headers.");
}

// ============================================================================
// TEST 2: Unknown career ID returns 404
// ============================================================================
async function testUnknownCareer() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
  });

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "astronaut-pilot" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 404);
  const data = await res.json();
  assert(data.error.includes("Career not found"));
  console.log("✓ Test 2 Passed: Unknown career ID returns 404.");
}

// ============================================================================
// TEST 3: Incomplete onboarding or missing profile returns prerequisite errors
// ============================================================================
async function testIncompleteOnboarding() {
  // Case 3a: Profile missing entirely
  const mockSupabaseNoProfile = createMockSupabase({
    user: { id: "user-123" },
    profile: null,
  });

  const resNoProfile = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabaseNoProfile
  );
  assert.strictEqual(resNoProfile.status, 404);
  const dataNoProfile = await resNoProfile.json();
  assert(dataNoProfile.error.includes("Veteran profile not found"));

  // Case 3b: Profile exists but onboarding is incomplete
  const mockSupabaseIncomplete = createMockSupabase({
    user: { id: "user-123" },
    profile: {
      id: "profile-1",
      user_id: "user-123",
      onboarding_completed: false,
    },
  });

  const resIncomplete = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabaseIncomplete
  );
  assert.strictEqual(resIncomplete.status, 400);
  const dataIncomplete = await resIncomplete.json();
  assert(dataIncomplete.error.includes("Onboarding profile is incomplete"));
  console.log("✓ Test 3 Passed: Missing profile returns 404; incomplete onboarding returns 400.");
}

// ============================================================================
// TEST 4: Missing translation returns 400
// ============================================================================
async function testMissingTranslation() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
    profile: {
      id: "profile-1",
      user_id: "user-123",
      onboarding_completed: true,
    },
    translation: null,
  });

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("No active skill translation found"));
  console.log("✓ Test 4 Passed: Missing translation record returns 400 with informative error.");
}

// ============================================================================
// TEST 5: Insufficient translation returns 400
// ============================================================================
async function testInsufficientTranslation() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
    profile: {
      id: "profile-1",
      user_id: "user-123",
      onboarding_completed: true,
    },
    translation: {
      id: "trans-1",
      user_id: "user-123",
      result: {
        status: "insufficient",
        summary: "Provided duties lacked operational detail to extract skills.",
        skills: [],
      },
    },
  });

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("insufficient detail"));
  console.log("✓ Test 5 Passed: Insufficient translation status returns 400 safely.");
}

// ============================================================================
// TEST 6: Corrupt saved translation returns 400
// ============================================================================
async function testCorruptTranslation() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
    profile: {
      id: "profile-1",
      user_id: "user-123",
      onboarding_completed: true,
    },
    translation: {
      id: "trans-1",
      user_id: "user-123",
      result: {
        bad_format: true,
        skills: "not-an-array",
      },
    },
  });

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("invalid or corrupted"));
  console.log("✓ Test 6 Passed: Corrupted database translation JSON rejected gracefully.");
}

// ============================================================================
// TEST 7: Valid translation and valid career returns 200 with full analysis
// ============================================================================
async function testValidTranslationAndCareer() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
    profile: {
      id: "profile-1",
      user_id: "user-123",
      onboarding_completed: true,
    },
    translation: {
      id: "trans-1",
      user_id: "user-123",
      edited_result: {
        status: "sufficient",
        summary: "Operations management and resource allocation veteran.",
        skills: [
          {
            civilian_skill: "Process Improvement",
            category: "Operations Management",
            description: "Engineered standard operating procedures reducing turnaround time by 30%.",
            evidence_quote: "engineered standard operating procedures reducing turnaround",
          },
          {
            civilian_skill: "Team Leadership",
            category: "Leadership",
            description: "Direct command of 40 frontline logistics and maintenance personnel.",
            evidence_quote: "direct command of 40 frontline personnel",
          },
        ],
      },
    },
  });

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 200);
  assert.strictEqual(
    res.headers.get("Cache-Control"),
    "private, no-cache, no-store, must-revalidate"
  );

  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.career.id, "operations-manager");
  assert.strictEqual(data.career.title, "Operations Manager");
  assert.strictEqual(data.career.industry, "Operations");

  assert(typeof data.readiness_percentage === "number");
  assert(data.readiness_percentage >= 0 && data.readiness_percentage <= 100);
  assert.strictEqual(
    data.total_requirements,
    data.demonstrated_count +
      data.needs_assessment_count +
      data.not_yet_demonstrated_count
  );
  assert(Array.isArray(data.requirements));
  assert.strictEqual(data.requirements.length, data.total_requirements);

  // Check grounded quote presence on demonstrated skill
  const demonstratedItem = data.requirements.find(
    (r: any) => r.classification === "demonstrated"
  );
  assert(demonstratedItem);
  assert(demonstratedItem.evidence_quote);
  console.log("✓ Test 7 Passed: Valid translation & career returns 200 with complete grounded analysis.");
}

// ============================================================================
// TEST 8: User-specific data isolation
// ============================================================================
async function testUserIsolation() {
  const querySpy: Record<string, any[]> = {};
  const authenticatedUserId = "veteran-user-456";

  const mockSupabase = createMockSupabase(
    {
      user: { id: authenticatedUserId },
      profile: {
        id: "profile-2",
        user_id: authenticatedUserId,
        onboarding_completed: true,
      },
      translation: {
        id: "trans-2",
        user_id: authenticatedUserId,
        result: {
          status: "sufficient",
          summary: "Logistics specialist.",
          skills: [
            {
              civilian_skill: "Inventory & Asset Control",
              category: "Logistics",
              description: "Maintained complete unit inventory logs.",
              evidence_quote: "maintained complete unit inventory logs",
            },
          ],
        },
      },
    },
    querySpy
  );

  const res = await handleSkillGapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 200);

  // Verify that veteran_profiles query was strictly scoped to authenticatedUserId
  const profileQueries = querySpy["veteran_profiles"];
  assert(profileQueries && profileQueries.length > 0);
  assert.strictEqual(profileQueries[0].col, "user_id");
  assert.strictEqual(profileQueries[0].val, authenticatedUserId);

  // Verify that skill_translations query was strictly scoped to authenticatedUserId
  const translationQueries = querySpy["skill_translations"];
  assert(translationQueries && translationQueries.length > 0);
  assert.strictEqual(translationQueries[0].col, "user_id");
  assert.strictEqual(translationQueries[0].val, authenticatedUserId);

  console.log("✓ Test 8 Passed: Database queries strictly scoped to authenticated user ID.");
}

async function runAllTests() {
  await testUnauthenticated();
  await testUnknownCareer();
  await testIncompleteOnboarding();
  await testMissingTranslation();
  await testInsufficientTranslation();
  await testCorruptTranslation();
  await testValidTranslationAndCareer();
  await testUserIsolation();

  console.log("\n=======================================================");
  console.log("ALL 8 SKILL GAP API ROUTE TESTS PASSED SUCCESSFULLY!");
  console.log("=======================================================");
}

runAllTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
