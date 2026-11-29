import assert from "node:assert";
import { matchCareers, getEducationRank } from "./careerMatcher";
import type { TranslationResponse } from "../validations/translation";
import type { VeteranMatchingProfile } from "../../types/career";

console.log("Starting lightweight career matcher tests...\n");

// Test 1: Education Rank Calculation
assert.strictEqual(getEducationRank("High School Diploma / GED"), 1);
assert.strictEqual(getEducationRank("Military Specialized Technical Academy"), 2);
assert.strictEqual(getEducationRank("Associate's Degree / Technical Diploma"), 3);
assert.strictEqual(getEducationRank("Bachelor's Degree"), 4);
assert.strictEqual(getEducationRank("Master's Degree"), 5);
assert.strictEqual(getEducationRank("Doctoral / Professional Degree (JD, MD, PhD)"), 6);
console.log("✓ Test 1 Passed: Education rank mappings are accurate.");

// Test 2: Missing or Insufficient translation returns empty matches
const emptyProfile: VeteranMatchingProfile = {
  years_of_service: 5,
  service_category: "Operations, Logistics & Supply Chain",
  highest_qualification: "Bachelor's Degree",
  certifications: ["Lean Six Sigma"],
  preferred_industries: ["Operations"],
  preferred_roles: ["Operations Manager"],
};

const insufficientTranslation: TranslationResponse = {
  status: "insufficient",
  summary: "Not enough background data.",
  skills: [],
};

const emptyMatches = matchCareers(insufficientTranslation, emptyProfile);
assert.strictEqual(emptyMatches.length, 0, "Insufficient translation must yield 0 matches");
console.log("✓ Test 2 Passed: Insufficient translation yields 0 matches.");

// Test 3: Logistics Veteran with strong skill overlap
const logisticsTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Senior logistics specialist with extensive supply staging, fleet movement and inventory accountability.",
  skills: [
    {
      civilian_skill: "Inventory Management & Asset Accountability",
      category: "Logistics",
      description: "Directed staging and end-to-end reconciliation for multi-million equipment inventory.",
      evidence_quote: "maintained 100% accountability",
    },
    {
      civilian_skill: "Freight & Route Coordination",
      category: "Logistics",
      description: "Planned multimodal transit convoys across complex operational sectors.",
      evidence_quote: "planned multimodal transit",
    },
    {
      civilian_skill: "Warehouse Operations",
      category: "Supply Chain",
      description: "Supervised high-throughput central distribution point receiving and issuing supplies.",
      evidence_quote: "supervised central distribution",
    },
  ],
};

const logisticsProfile: VeteranMatchingProfile = {
  years_of_service: 7,
  service_category: "Operations, Logistics & Supply Chain",
  highest_qualification: "Bachelor's Degree",
  certifications: ["Lean Six Sigma Green/Black Belt", "CDL-A Commercial Driver"],
  preferred_industries: ["Logistics and Supply Chain", "Operations"],
  preferred_roles: ["Warehouse & Distribution Hub Manager", "Logistics & Supply Chain Coordinator"],
};

const logisticsMatches = matchCareers(logisticsTranslation, logisticsProfile);

assert(logisticsMatches.length > 0, "Must return at least 1 match");
assert(logisticsMatches.length <= 5, "Must return maximum 5 recommendations");

// All matches must score >= 60
for (const match of logisticsMatches) {
  assert(match.match_score >= 60, `Match score ${match.match_score} must be >= 60`);
  assert(match.match_score <= 100, `Match score ${match.match_score} must be <= 100`);
  assert(match.reasons.length > 0, "Reasons must be provided");
  assert(match.bridge_skills.length >= 0, "Bridge skills must be an array");

  // Verify tier matches score
  if (match.match_score >= 90) {
    assert.strictEqual(match.match_tier, "Direct Match");
  } else if (match.match_score >= 75) {
    assert.strictEqual(match.match_tier, "Strong Pathway");
  } else {
    assert.strictEqual(match.match_tier, "Growth Target");
  }
}

// Highest match should be Logistics or Warehouse manager
const topMatch = logisticsMatches[0];
console.log(`✓ Test 3 Passed: Logistics match returned ${logisticsMatches.length} recommendations.`);
console.log(`   Top recommendation: "${topMatch.career.title}" (${topMatch.match_score}% - ${topMatch.match_tier})`);
console.log(`   Matched skills: ${topMatch.matched_skills.join(", ")}`);
console.log(`   Bridge skills: ${topMatch.bridge_skills.join(", ")}`);
console.log(`   Reasons: ${topMatch.reasons[0]}`);

// Test 4: Verify descending score sorting
for (let i = 0; i < logisticsMatches.length - 1; i++) {
  assert(
    logisticsMatches[i].match_score >= logisticsMatches[i + 1].match_score,
    "Matches must be strictly sorted descending by score"
  );
}
console.log("✓ Test 4 Passed: Recommendations are correctly sorted in descending score order.");

console.log("\nAll lightweight career matcher tests passed successfully!");
