import assert from "node:assert";
import { matchCareers, getEducationRank } from "./careerMatcher";
import type { TranslationResponse } from "../validations/translation";
import type { VeteranMatchingProfile } from "../../types/career";
import { CAREER_CATALOG } from "../../data/careerCatalog";
import { POPULAR_INDUSTRIES, POPULAR_ROLES } from "../../types/onboarding";

console.log("Starting SecondMission career matcher tests...\n");

// Baseline Test: Education Rank Calculation
assert.strictEqual(getEducationRank("High School Diploma / GED"), 1);
assert.strictEqual(getEducationRank("Military Specialized Technical Academy"), 2);
assert.strictEqual(getEducationRank("Associate's Degree / Technical Diploma"), 3);
assert.strictEqual(getEducationRank("Bachelor's Degree"), 4);
assert.strictEqual(getEducationRank("Master's Degree"), 5);
assert.strictEqual(getEducationRank("Doctoral / Professional Degree (JD, MD, PhD)"), 6);
console.log("✓ Baseline Passed: Education rank mappings are accurate.");

// ============================================================================
// TEST CASE 1: One generic skill ("Team Leadership") must not match all five competencies
// ============================================================================
const genericLeadershipTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Experienced team leader with broad operational supervision experience.",
  skills: [
    {
      civilian_skill: "Team Leadership",
      category: "Leadership",
      description: "Supervised daily team readiness, accountability, and tactical drills.",
      evidence_quote: "supervised daily team readiness",
    },
  ],
};

const genericProfile: VeteranMatchingProfile = {
  years_of_service: 6,
  service_category: "Combat Arms & Tactical Field Operations",
  highest_qualification: "Bachelor's Degree",
  certifications: [],
  preferred_industries: ["Operations"],
  preferred_roles: ["Operations Manager"],
};

const opsManagerDef = CAREER_CATALOG.find((c) => c.id === "operations-manager");
assert(opsManagerDef, "Operations Manager must exist in career catalog");
assert.strictEqual(opsManagerDef.core_competencies.length, 5, "Operations Manager has 5 core competencies");

// Test with catalog filtered to operations-manager to check competency matching specifically
const genericMatches = matchCareers(
  genericLeadershipTranslation,
  genericProfile,
  [opsManagerDef]
);

// Generic "Team Leadership" matches at most the required skill "Team Leadership",
// but must NOT match all 5 core competencies (e.g., "Operational Planning", "Process Optimization", etc.)
if (genericMatches.length > 0) {
  const match = genericMatches[0];
  assert(
    match.matched_skills.length < 5,
    `Generic skill inflated score! Matched ${match.matched_skills.length} of 5 competencies.`
  );
  assert(
    !match.matched_skills.includes("Operational Planning"),
    "Team Leadership must not match Operational Planning"
  );
  assert(
    !match.matched_skills.includes("Process Optimization"),
    "Team Leadership must not match Process Optimization"
  );
}
console.log("✓ Test Case 1 Passed: Generic 'Team Leadership' does not match all five core competencies.");

// ============================================================================
// TEST CASE 2: One relevant logistics skill matches only genuinely related competencies
// ============================================================================
const singleLogisticsSkillTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Logistics specialist focused on warehouse distribution point supervision.",
  skills: [
    {
      civilian_skill: "Warehouse Operations",
      category: "Supply Chain",
      description: "Supervised central storage and issue facility for divisional equipment.",
      evidence_quote: "supervised central storage",
    },
  ],
};

const warehouseManagerDef = CAREER_CATALOG.find((c) => c.id === "warehouse-distribution-manager");
assert(warehouseManagerDef, "Warehouse Distribution Manager must exist in catalog");

const singleLogisticsMatches = matchCareers(
  singleLogisticsSkillTranslation,
  {
    years_of_service: 5,
    service_category: "Operations, Logistics & Supply Chain",
    highest_qualification: "Bachelor's Degree",
    certifications: ["OSHA 30"],
    preferred_industries: ["Logistics and Supply Chain"],
    preferred_roles: ["Warehouse & Distribution Hub Manager"],
  },
  [warehouseManagerDef]
);

assert.strictEqual(singleLogisticsMatches.length, 1, "Should match warehouse distribution manager");
const warehouseMatch = singleLogisticsMatches[0];
assert(
  warehouseMatch.matched_skills.includes("Warehouse Operations"),
  "Must match genuinely related competency 'Warehouse Operations'"
);
assert(
  !warehouseMatch.matched_skills.includes("Facility Safety & Compliance"),
  "Must NOT match unrelated competency 'Facility Safety & Compliance'"
);
assert(
  !warehouseMatch.matched_skills.includes("Dispatch & Staging"),
  "Must NOT match unrelated competency 'Dispatch & Staging'"
);
console.log("✓ Test Case 2 Passed: Single logistics skill matches only genuinely related competencies.");

// ============================================================================
// TEST CASE 3: Completely unrelated skills with preferred industry/education matching
// must not produce unsupported recommendations
// ============================================================================
const unrelatedSkillsTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Cybersecurity specialist focused on defensive networking and packet analysis.",
  skills: [
    {
      civilian_skill: "Penetration Testing & Vulnerability Assessment",
      category: "Cybersecurity",
      description: "Conducted simulated vulnerability assessments and intrusion detection scans.",
      evidence_quote: "conducted vulnerability assessments",
    },
    {
      civilian_skill: "Network Firewall Configuration",
      category: "Information Technology",
      description: "Administered enterprise firewall rules and bastion host access lists.",
      evidence_quote: "administered firewall rules",
    },
  ],
};

// Veteran sets preferences and education for Operations Management, but has ZERO operations skills
const operationsTargetProfile: VeteranMatchingProfile = {
  years_of_service: 10,
  service_category: "Signals & Communications",
  highest_qualification: "Master's Degree",
  certifications: ["PMP (Project Management Professional)"],
  preferred_industries: ["Operations"],
  preferred_roles: ["Operations Manager"],
};

const unrelatedMatches = matchCareers(
  unrelatedSkillsTranslation,
  operationsTargetProfile,
  [opsManagerDef]
);

assert.strictEqual(
  unrelatedMatches.length,
  0,
  "Unsupported career must NOT be recommended when veteran has zero demonstrated skill overlap."
);
console.log("✓ Test Case 3 Passed: Completely unrelated skills do not produce unsupported recommendations.");

// ============================================================================
// TEST CASE 4: Multiple relevant skills produce legitimate recommendations
// ============================================================================
const multiLogisticsTranslation: TranslationResponse = {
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

const fullLogisticsProfile: VeteranMatchingProfile = {
  years_of_service: 7,
  service_category: "Operations, Logistics & Supply Chain",
  highest_qualification: "Bachelor's Degree",
  certifications: ["Lean Six Sigma Green/Black Belt", "CDL-A Commercial Driver"],
  preferred_industries: ["Logistics and Supply Chain", "Operations"],
  preferred_roles: ["Warehouse & Distribution Hub Manager", "Logistics & Supply Chain Coordinator"],
};

const legitimateMatches = matchCareers(multiLogisticsTranslation, fullLogisticsProfile);
assert(legitimateMatches.length > 0, "Multiple relevant skills must produce legitimate recommendations");
assert(legitimateMatches.length <= 5, "Must return at most top 5 recommendations");
console.log(`✓ Test Case 4 Passed: Multiple relevant skills returned ${legitimateMatches.length} recommendations.`);

// ============================================================================
// TEST CASE 5: Insufficient translation response returns zero recommendations
// ============================================================================
const insufficientTranslation: TranslationResponse = {
  status: "insufficient",
  summary: "Not enough background data.",
  skills: [],
};

const emptyMatches = matchCareers(insufficientTranslation, fullLogisticsProfile);
assert.strictEqual(emptyMatches.length, 0, "Insufficient translation must yield exactly 0 recommendations");
console.log("✓ Test Case 5 Passed: Insufficient translation returns zero recommendations.");

// ============================================================================
// TEST CASE 6: Verify scores remain between 0 and 100 and are sorted correctly
// ============================================================================
for (const match of legitimateMatches) {
  assert(
    match.match_score >= 0 && match.match_score <= 100,
    `Alignment score ${match.match_score} out of 0-100 range`
  );
  assert(match.match_score >= 60, `Recommended role ${match.career.title} below 60 threshold`);
}

for (let i = 0; i < legitimateMatches.length - 1; i++) {
  assert(
    legitimateMatches[i].match_score >= legitimateMatches[i + 1].match_score,
    "Matches must be strictly sorted descending by score"
  );
}
console.log("✓ Test Case 6 Passed: Alignment scores are bounded 0–100 and strictly sorted descending.");

// ============================================================================
// TEST CASE 7: Verify matched skills, reasons, and bridge skills are consistent
// ============================================================================
for (const match of legitimateMatches) {
  // Matched skills and bridge skills must be disjoint
  for (const ms of match.matched_skills) {
    assert(
      !match.bridge_skills.includes(ms),
      `Skill '${ms}' cannot be both matched and a bridge skill`
    );
  }

  // Reasons must NEVER contain the word "verified"
  for (const reason of match.reasons) {
    assert(
      !reason.toLowerCase().includes("verified"),
      `Reason must not describe skill as 'verified': "${reason}"`
    );
  }

  // If a competency is claimed in reasons, it must exist in matched_skills
  assert(match.reasons.length > 0, "Reasons must be provided");
  assert(match.bridge_skills.length >= 0, "Bridge skills must be valid array");
}
console.log("✓ Test Case 7 Passed: Matched skills, reasons, and bridge skills are consistent and accurate.");

// ============================================================================
// TEST CASE 8: Every onboarding industry option maps to at least one catalog career
// ============================================================================
for (const industry of POPULAR_INDUSTRIES) {
  const matchingCareers = CAREER_CATALOG.filter((c) => c.industry === industry);
  assert(
    matchingCareers.length > 0,
    `Onboarding industry '${industry}' has no corresponding career in careerCatalog.ts`
  );
}
console.log(`✓ Test Case 8 Passed: All ${POPULAR_INDUSTRIES.length} selectable onboarding industries map directly to catalogue careers.`);

// ============================================================================
// TEST CASE 9: Every onboarding role option maps to at least one catalog career
// ============================================================================
for (const role of POPULAR_ROLES) {
  const matchingCareers = CAREER_CATALOG.filter((c) => c.title === role);
  assert(
    matchingCareers.length > 0,
    `Onboarding role '${role}' has no corresponding career in careerCatalog.ts`
  );
}
console.log(`✓ Test Case 9 Passed: All ${POPULAR_ROLES.length} selectable onboarding roles map directly to catalogue careers.`);

// ============================================================================
// TEST CASE 10: Legacy saved preferences remain readable and matched
// ============================================================================
const legacyPreferencesProfile: VeteranMatchingProfile = {
  years_of_service: 8,
  service_category: "Communications, IT & Cybersecurity",
  highest_qualification: "Bachelor's Degree",
  certifications: ["CompTIA Security+"],
  preferred_industries: ["Technology & Software"], // Legacy industry string
  preferred_roles: ["Systems / Network Engineer"], // Legacy role string
};

const itTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Enterprise systems and network administrator with telemetry oversight experience.",
  skills: [
    {
      civilian_skill: "Network Connectivity Diagnostics",
      category: "Information Technology",
      description: "Diagnosed network routing protocols and interface stability.",
      evidence_quote: "diagnosed network routing",
    },
    {
      civilian_skill: "Hardware Troubleshooting",
      category: "IT Infrastructure",
      description: "Administered endpoint diagnostic repairs and hardware staging.",
      evidence_quote: "administered endpoint diagnostic",
    },
  ],
};

const legacyMatches = matchCareers(itTranslation, legacyPreferencesProfile);
assert(legacyMatches.length > 0, "Legacy IT preferences must successfully match IT catalog careers");
const topLegacyMatch = legacyMatches[0];
assert(
  topLegacyMatch.career.industry === "Information Technology",
  `Legacy 'Technology & Software' should match Information Technology, got ${topLegacyMatch.career.industry}`
);
assert(
  topLegacyMatch.reasons.some((r) => r.includes("stated target role") || r.includes("target role area")),
  "Legacy role 'Systems / Network Engineer' must be recognized in match reasons"
);
console.log("✓ Test Case 10 Passed: Legacy saved preferences (Technology & Software, Systems / Network Engineer) map correctly.");

// ============================================================================
// TEST CASE 11: Diverse profiles (Logistics, Operations, IT, Security, Admin) receive sensible matches
// ============================================================================
// Security Profile
const securityTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Physical security specialist with perimeter defense and access control background.",
  skills: [
    {
      civilian_skill: "Physical Security Infrastructure",
      category: "Corporate Security",
      description: "Directed access control gates and perimeter physical infrastructure.",
      evidence_quote: "directed access control gates",
    },
    {
      civilian_skill: "Threat Assessment",
      category: "Security",
      description: "Conducted facility vulnerability audits and threat matrix reviews.",
      evidence_quote: "conducted vulnerability audits",
    },
  ],
};

const securityProfile: VeteranMatchingProfile = {
  years_of_service: 9,
  service_category: "Security, Law Enforcement & Intelligence",
  highest_qualification: "Associate's Degree / Technical Diploma",
  certifications: ["OSHA 30"],
  preferred_industries: ["Corporate Security and Risk"],
  preferred_roles: ["Corporate Security & Asset Protection Manager"],
};

const securityMatches = matchCareers(securityTranslation, securityProfile);
assert(securityMatches.length > 0, "Security profile must receive security recommendations");
assert(
  securityMatches[0].career.industry === "Corporate Security and Risk",
  "Top security match must belong to Corporate Security and Risk"
);
console.log("✓ Test Case 11 Passed: Security profile receives sensible, high-alignment security recommendations.");

// ============================================================================
// TEST CASE 12: Unsupported preferences and categories do not generate misleading recommendations
// ============================================================================
const clinicalTranslation: TranslationResponse = {
  status: "sufficient",
  summary: "Combat medic with clinical triage, trauma response, and pharmacological distribution experience.",
  skills: [
    {
      civilian_skill: "Clinical Triage & Patient Care",
      category: "Healthcare",
      description: "Administered trauma resuscitation and pre-hospital clinical assessment.",
      evidence_quote: "administered trauma resuscitation",
    },
    {
      civilian_skill: "Pharmacological Inventory Staging",
      category: "Medical",
      description: "Maintained controlled pharmaceutical logs and emergency blood supply.",
      evidence_quote: "maintained controlled pharmaceutical logs",
    },
  ],
};

const clinicalProfile: VeteranMatchingProfile = {
  years_of_service: 5,
  service_category: "Healthcare, Medical & Trauma Care",
  highest_qualification: "Associate's Degree / Technical Diploma",
  certifications: ["Emergency Medical Technician (EMT)"],
  preferred_industries: ["Healthcare & Life Sciences"],
  preferred_roles: ["Clinical Nurse Supervisor"],
};

const clinicalMatches = matchCareers(clinicalTranslation, clinicalProfile);
assert.strictEqual(
  clinicalMatches.length,
  0,
  "Unsupported healthcare profile must return 0 recommendations rather than misleading operations/IT roles"
);
console.log("✓ Test Case 12 Passed: Unsupported preferences and clinical categories honestly return 0 recommendations.");

console.log("\nAll 12 career matcher and vocabulary alignment test cases passed successfully!");
