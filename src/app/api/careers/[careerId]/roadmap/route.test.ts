import assert from "node:assert";
import { handleRoadmapRequest } from "./route";

console.log("Starting SecondMission Roadmap API route tests...\n");

type MockDbConfig = {
  user?: { id: string; email?: string } | null;
  authError?: any;
  profile?: any;
  profileError?: any;
  translation?: any;
  translationError?: any;
};

/**
 * Creates a deterministic mock Supabase client to test all roadmap route branches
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

const mockRequest = new Request("http://localhost:3000/api/careers/operations-manager/roadmap");

// ============================================================================
// TEST 1: Unauthenticated request returns 401
// ============================================================================
async function testUnauthenticated() {
  const mockSupabase = createMockSupabase({
    user: null,
    authError: { message: "No session active" },
  });

  const res = await handleRoadmapRequest(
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

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "space-marine-officer" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 404);
  const data = await res.json();
  assert(data.error.includes("Career not found"));
  console.log("✓ Test 2 Passed: Unknown career ID returns 404.");
}

// ============================================================================
// TEST 3: Missing profile returns 404
// ============================================================================
async function testMissingProfile() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
    profile: null,
  });

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 404);
  const data = await res.json();
  assert(data.error.includes("Veteran profile not found"));
  console.log("✓ Test 3 Passed: Missing profile returns 404 with helpful error message.");
}

// ============================================================================
// TEST 4: Incomplete onboarding returns 400
// ============================================================================
async function testIncompleteOnboarding() {
  const mockSupabase = createMockSupabase({
    user: { id: "user-123" },
    profile: {
      id: "profile-1",
      user_id: "user-123",
      onboarding_completed: false,
    },
  });

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("Onboarding profile is incomplete"));
  console.log("✓ Test 4 Passed: Incomplete onboarding profile returns 400.");
}

// ============================================================================
// TEST 5: Missing translation returns 400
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

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("No active skill translation found"));
  console.log("✓ Test 5 Passed: Missing translation record returns 400.");
}

// ============================================================================
// TEST 6: Invalid / corrupted translation returns 400
// ============================================================================
async function testInvalidTranslation() {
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
        bad_structure: 42,
      },
    },
  });

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("invalid or corrupted"));
  console.log("✓ Test 6 Passed: Corrupted translation schema rejected gracefully.");
}

// ============================================================================
// TEST 7: Insufficient translation returns 400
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
        summary: "Provided details lacked required operational substance.",
        skills: [],
      },
    },
  });

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert(data.error.includes("insufficient detail"));
  console.log("✓ Test 7 Passed: Insufficient translation status returns 400 safely.");
}

// ============================================================================
// TEST 8: Successful roadmap generation returns 200 with structured roadmap
// ============================================================================
async function testSuccessfulRoadmap() {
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
        summary: "Operations veteran with tactical leadership background.",
        skills: [
          {
            civilian_skill: "Operational Planning",
            category: "Operations Management",
            description: "Developed contingency plans for tactical movements.",
            evidence_quote: "developed contingency plans",
          },
        ],
      },
    },
  });

  const res = await handleRoadmapRequest(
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

  const roadmap = data.roadmap;
  assert(roadmap);
  assert.strictEqual(roadmap.career_id, "operations-manager");
  assert(roadmap.total_tasks > 0 && roadmap.total_tasks <= 8);
  assert(roadmap.estimated_total_weeks > 0);
  assert(roadmap.milestones.length >= 1);
  assert.strictEqual(roadmap.is_advanced_pathway, false);

  // Check that demonstrated skill "Operational Planning" is excluded from tasks
  const hasDemonstrated = roadmap.tasks.some(
    (t: any) => t.skill_name === "Operational Planning"
  );
  assert.strictEqual(hasDemonstrated, false, "Demonstrated skill must be excluded from development tasks");

  console.log("✓ Test 8 Passed: Successful roadmap generation returns 200 with structured roadmap & milestones.");
}

// ============================================================================
// TEST 9: User data isolation
// ============================================================================
async function testUserIsolation() {
  const querySpy: Record<string, any[]> = {};
  const authenticatedUserId = "isolated-veteran-789";

  const mockSupabase = createMockSupabase(
    {
      user: { id: authenticatedUserId },
      profile: {
        id: "profile-9",
        user_id: authenticatedUserId,
        onboarding_completed: true,
      },
      translation: {
        id: "trans-9",
        user_id: authenticatedUserId,
        result: {
          status: "sufficient",
          summary: "Logistics specialist.",
          skills: [
            {
              civilian_skill: "Inventory Control",
              category: "Logistics",
              description: "Maintained depot logs.",
              evidence_quote: "maintained depot logs",
            },
          ],
        },
      },
    },
    querySpy
  );

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-manager" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 200);

  // Verify profile query scoped to authenticatedUserId
  const profileQueries = querySpy["veteran_profiles"];
  assert(profileQueries && profileQueries.length > 0);
  assert.strictEqual(profileQueries[0].col, "user_id");
  assert.strictEqual(profileQueries[0].val, authenticatedUserId);

  // Verify translation query scoped to authenticatedUserId
  const translationQueries = querySpy["skill_translations"];
  assert(translationQueries && translationQueries.length > 0);
  assert.strictEqual(translationQueries[0].col, "user_id");
  assert.strictEqual(translationQueries[0].val, authenticatedUserId);

  console.log("✓ Test 9 Passed: Database queries strictly scoped to authenticated user ID.");
}

// ============================================================================
// TEST 10: All-demonstrated advanced pathway returns 200 with is_advanced_pathway
// ============================================================================
async function testAllDemonstratedPathway() {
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
        status: "sufficient",
        summary: "Operations supervisor with complete demonstrated competencies.",
        skills: [
          {
            civilian_skill: "Shift Supervision",
            category: "Operations Management",
            description: "Direct shift supervision.",
            evidence_quote: "direct shift supervision",
          },
          {
            civilian_skill: "Standard Operating Procedures (SOP)",
            category: "Operations Management",
            description: "Enforced standard operating procedures.",
            evidence_quote: "enforced standard operating procedures",
          },
          {
            civilian_skill: "Safety Compliance",
            category: "Operations Management",
            description: "Managed safety compliance standards.",
            evidence_quote: "managed safety compliance",
          },
          {
            civilian_skill: "Team Coordination",
            category: "Operations Management",
            description: "Coordinated operational teams.",
            evidence_quote: "coordinated operational teams",
          },
          {
            civilian_skill: "Team Supervision",
            category: "Operations Management",
            description: "Supervised frontline personnel.",
            evidence_quote: "supervised frontline personnel",
          },
          {
            civilian_skill: "Workplace Safety",
            category: "Operations Management",
            description: "Maintained workplace safety guidelines.",
            evidence_quote: "maintained workplace safety",
          },
          {
            civilian_skill: "Daily Operational Reporting",
            category: "Operations Management",
            description: "Generated daily operational readiness reports.",
            evidence_quote: "generated daily operational reports",
          },
          {
            civilian_skill: "Escalation Management",
            category: "Operations Management",
            description: "Handled incident escalation protocols.",
            evidence_quote: "handled incident escalation protocols",
          },
        ],
      },
    },
  });

  const res = await handleRoadmapRequest(
    mockRequest,
    { params: Promise.resolve({ careerId: "operations-supervisor" }) },
    mockSupabase
  );

  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.roadmap.is_advanced_pathway, true);
  assert(data.roadmap.summary.includes("All assessed requirements"));
  assert(data.roadmap.tasks.length > 0);

  console.log("✓ Test 10 Passed: All-demonstrated profile triggers advanced executive pathway.");
}

async function runAllTests() {
  await testUnauthenticated();
  await testUnknownCareer();
  await testMissingProfile();
  await testIncompleteOnboarding();
  await testMissingTranslation();
  await testInvalidTranslation();
  await testInsufficientTranslation();
  await testSuccessfulRoadmap();
  await testUserIsolation();
  await testAllDemonstratedPathway();

  console.log("\n=======================================================");
  console.log("ALL 10 ROADMAP API ROUTE TESTS PASSED SUCCESSFULLY!");
  console.log("=======================================================");
}

runAllTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
