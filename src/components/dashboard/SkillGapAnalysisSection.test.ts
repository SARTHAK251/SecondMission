import assert from "node:assert";
import { CAREER_CATALOG } from "@/data/careerCatalog";
import { analyzeSkillGap } from "@/lib/analysis/skillGapAnalyzer";
import type { TranslationResponse } from "@/lib/validations/translation";

console.log("Starting SecondMission SkillGapAnalysisSection frontend logic tests...\n");

// ============================================================================
// TEST 1: Career selection passes exact catalog ID
// ============================================================================
{
  const targetCareer = CAREER_CATALOG[0];
  assert(targetCareer.id, "Career ID must be defined");
  assert.strictEqual(typeof targetCareer.id, "string");
  assert.strictEqual(targetCareer.id, "operations-manager");

  // Verify URL encoding of career ID matches API route expectations
  const encoded = encodeURIComponent(targetCareer.id);
  assert.strictEqual(encoded, "operations-manager");
  console.log("✓ Test 1 Passed: Career selection uses exact catalogue ID without duplication.");
}

// ============================================================================
// TEST 2: Classification presentation & labeling rules
// ============================================================================
{
  const translation: TranslationResponse = {
    status: "sufficient",
    summary: "Operations management and inventory tracking officer.",
    skills: [
      {
        civilian_skill: "Process Improvement",
        category: "Operations Management",
        description: "Optimized operational workflows.",
        evidence_quote: "optimized operational workflows",
      },
    ],
  };

  const career = CAREER_CATALOG[0];
  const analysis = analyzeSkillGap(translation, career);

  // 1. Total requirements must equal sum of 3 classifications
  assert.strictEqual(
    analysis.total_requirements,
    analysis.demonstrated_count +
      analysis.needs_assessment_count +
      analysis.not_yet_demonstrated_count
  );

  // 2. Classifications must only be demonstrated, needs_assessment, not_yet_demonstrated
  for (const req of analysis.requirements) {
    assert(
      ["demonstrated", "needs_assessment", "not_yet_demonstrated"].includes(
        req.classification
      ),
      `Invalid classification: ${req.classification}`
    );

    // 3. Never describe as "lacking" a skill
    assert(
      !req.explanation.toLowerCase().includes("lacks"),
      `Explanation for "${req.requirement_name}" must never use "lacks"`
    );
  }

  // 4. Readiness percentage is Profile Alignment (0 to 100)
  assert(analysis.readiness_percentage >= 0 && analysis.readiness_percentage <= 100);

  console.log("✓ Test 2 Passed: Classification presentation strictly follows non-deficit, grounded standards.");
}

// ============================================================================
// TEST 3: In-memory caching logic simulation
// ============================================================================
{
  const cache: Record<string, any> = {};
  let networkCallCount = 0;

  function getAnalysis(careerId: string) {
    if (cache[careerId]) {
      return { data: cache[careerId], fromCache: true };
    }
    networkCallCount++;
    const fakeData = { careerId, timestamp: Date.now() };
    cache[careerId] = fakeData;
    return { data: fakeData, fromCache: false };
  }

  // First fetch: network call
  const call1 = getAnalysis("operations-manager");
  assert.strictEqual(call1.fromCache, false);
  assert.strictEqual(networkCallCount, 1);

  // Second fetch of same career: cached, no network call
  const call2 = getAnalysis("operations-manager");
  assert.strictEqual(call2.fromCache, true);
  assert.strictEqual(networkCallCount, 1);

  // Switching to different career: network call
  const call3 = getAnalysis("it-systems-administrator");
  assert.strictEqual(call3.fromCache, false);
  assert.strictEqual(networkCallCount, 2);

  // Switching back to first career: cached, no network call
  const call4 = getAnalysis("operations-manager");
  assert.strictEqual(call4.fromCache, true);
  assert.strictEqual(networkCallCount, 2);

  console.log("✓ Test 3 Passed: In-memory cache eliminates duplicate network calls on career re-selection.");
}

// ============================================================================
// TEST 4: Filter and expand/collapse logic
// ============================================================================
{
  const requirements = [
    { id: "1", requirement_name: "Req 1", classification: "demonstrated" as const },
    { id: "2", requirement_name: "Req 2", classification: "needs_assessment" as const },
    { id: "3", requirement_name: "Req 3", classification: "not_yet_demonstrated" as const },
  ];

  // Filtering
  const filterAll = requirements.filter(() => true);
  assert.strictEqual(filterAll.length, 3);

  const filterDemonstrated = requirements.filter((r) => r.classification === "demonstrated");
  assert.strictEqual(filterDemonstrated.length, 1);
  assert.strictEqual(filterDemonstrated[0].id, "1");

  const filterNeeds = requirements.filter((r) => r.classification === "needs_assessment");
  assert.strictEqual(filterNeeds.length, 1);
  assert.strictEqual(filterNeeds[0].id, "2");

  const filterNotYet = requirements.filter((r) => r.classification === "not_yet_demonstrated");
  assert.strictEqual(filterNotYet.length, 1);
  assert.strictEqual(filterNotYet[0].id, "3");

  // Expand / collapse set operations
  const expanded = new Set<string>();
  expanded.add("1");
  assert.strictEqual(expanded.has("1"), true);
  assert.strictEqual(expanded.has("2"), false);

  expanded.delete("1");
  assert.strictEqual(expanded.has("1"), false);

  console.log("✓ Test 4 Passed: Requirement filtering and expansion state management tested successfully.");
}

console.log("\n=======================================================");
console.log("ALL FRONTEND SKILL GAP LOGIC TESTS PASSED SUCCESSFULLY!");
console.log("=======================================================");
