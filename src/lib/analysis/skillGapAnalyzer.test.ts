import assert from "node:assert";
import {
  analyzeSkillGap,
  isDemonstratedMatch,
  checkPartialEvidence,
} from "./skillGapAnalyzer";
import type { TranslationResponse } from "../validations/translation";
import { CAREER_CATALOG } from "../../data/careerCatalog";
import type { CareerDefinition } from "../../types/career";

console.log("Starting SecondMission Skill Gap Analysis Engine tests...\n");

// ============================================================================
// TEST 1: All requirements demonstrated (perfect match profile)
// ============================================================================
{
  const targetCareer: CareerDefinition = {
    id: "test-ops-lead",
    title: "Operations Lead",
    industry: "Operations",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: ["Process Optimization", "Resource Allocation"],
    matched_categories: ["Operations Management"],
    preferred_certifications: ["Lean Six Sigma"],
    summary: "Leads daily operational workflows.",
    required_skills: ["Team Leadership", "Inventory & Asset Control"],
  };

  const perfectTranslation: TranslationResponse = {
    status: "sufficient",
    summary: "Extensive background in operational workflows and inventory leadership.",
    skills: [
      {
        civilian_skill: "Process Optimization",
        category: "Operations Management",
        description: "Optimized turnaround times for equipment overhaul by 25%.",
        evidence_quote: "optimized turnaround times for equipment overhaul",
      },
      {
        civilian_skill: "Resource Allocation",
        category: "Operations Management",
        description: "Allocated logistics resources and staff across multiple operational zones.",
        evidence_quote: "allocated logistics resources and staff",
      },
      {
        civilian_skill: "Team Leadership",
        category: "Leadership",
        description: "Led tactical teams in high-tempo deployments.",
        evidence_quote: "led tactical teams in high-tempo deployments",
      },
      {
        civilian_skill: "Inventory & Asset Control",
        category: "Logistics",
        description: "Supervised asset tracking and quarterly inventory accountability audits.",
        evidence_quote: "supervised asset tracking and quarterly inventory audits",
      },
    ],
  };

  const result = analyzeSkillGap(perfectTranslation, targetCareer);

  assert.strictEqual(result.total_requirements, 4);
  assert.strictEqual(result.demonstrated_count, 4);
  assert.strictEqual(result.needs_assessment_count, 0);
  assert.strictEqual(result.not_yet_demonstrated_count, 0);
  assert.strictEqual(result.readiness_percentage, 100);
  assert(
    result.requirements.every((r) => r.classification === "demonstrated"),
    "All requirements should be classified as demonstrated"
  );
  console.log("✓ Test 1 Passed: Perfect match profile achieves 100% demonstrated status.");
}

// ============================================================================
// TEST 2: No requirements demonstrated (Clinical Medic vs IT Systems Admin)
// ============================================================================
{
  const itAdminCareer = CAREER_CATALOG.find(
    (c) => c.id === "it-systems-administrator"
  );
  assert(itAdminCareer, "it-systems-administrator must exist in career catalogue");

  const medicTranslation: TranslationResponse = {
    status: "sufficient",
    summary: "Combat medic with frontline trauma response and clinical triage experience.",
    skills: [
      {
        civilian_skill: "Clinical Triage",
        category: "Healthcare",
        description: "Assessed incoming trauma patients under austere combat conditions.",
        evidence_quote: "assessed incoming trauma patients under austere conditions",
      },
      {
        civilian_skill: "Emergency Patient Care",
        category: "Healthcare",
        description: "Administered life-saving medical stabilization and wound treatment.",
        evidence_quote: "administered life-saving medical stabilization",
      },
      {
        civilian_skill: "Medical Evacuation Protocols",
        category: "Healthcare",
        description: "Coordinated casualty evacuation flights with regional base hospitals.",
        evidence_quote: "coordinated casualty evacuation flights",
      },
    ],
  };

  const result = analyzeSkillGap(medicTranslation, itAdminCareer);

  assert.strictEqual(result.demonstrated_count, 0);
  assert.strictEqual(result.needs_assessment_count, 0);
  assert.strictEqual(result.not_yet_demonstrated_count, result.total_requirements);
  assert.strictEqual(result.readiness_percentage, 0);
  assert(
    result.requirements.every((r) => r.classification === "not_yet_demonstrated"),
    "All requirements should be not_yet_demonstrated"
  );

  // Verify honest, non-judgmental framing (never claim veteran "lacks" skills)
  for (const req of result.requirements) {
    assert(
      !req.explanation.toLowerCase().includes("lacks"),
      `Explanation for "${req.requirement_name}" must never claim veteran lacks a skill`
    );
    assert(
      req.explanation.includes("not yet been demonstrated"),
      `Explanation must frame as not yet demonstrated: ${req.explanation}`
    );
  }
  console.log("✓ Test 2 Passed: Medic profile against IT role yields 0% with respectful framing.");
}

// ============================================================================
// TEST 3: Partial evidence requiring assessment (needs_assessment)
// ============================================================================
{
  const testCareer: CareerDefinition = {
    id: "cyber-incident-analyst",
    title: "Incident Response Lead",
    industry: "Information Technology",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: ["Incident Response", "Vulnerability Remediation"],
    matched_categories: ["Information Technology", "Cybersecurity"],
    preferred_certifications: ["CompTIA Security+"],
    summary: "Monitors and responds to security incidents.",
    required_skills: ["Threat Assessment", "Root Cause Analysis"],
  };

  const partialTranslation: TranslationResponse = {
    status: "sufficient",
    summary: "Emergency operations and threat reporting officer.",
    skills: [
      {
        civilian_skill: "Emergency Incident Management", // Shares substantive token "incident"
        category: "Operations",
        description: "Managed physical threat response and coordinated emergency team dispatch.",
        evidence_quote: "managed physical threat response",
      },
    ],
  };

  const result = analyzeSkillGap(partialTranslation, testCareer);
  const incidentReq = result.requirements.find(
    (r) => r.requirement_name === "Incident Response"
  );

  assert(incidentReq, "Incident Response requirement must be present");
  assert.strictEqual(
    incidentReq.classification,
    "needs_assessment",
    "Should be classified as needs_assessment due to partial substantive overlap"
  );
  assert.strictEqual(incidentReq.related_skill, "Emergency Incident Management");
  assert.strictEqual(incidentReq.evidence_quote, "managed physical threat response");
  assert(
    result.needs_assessment_count >= 1,
    "At least one requirement should be in needs_assessment"
  );
  console.log("✓ Test 3 Passed: Partial evidence triggers needs_assessment with grounded quote.");
}

// ============================================================================
// TEST 4: Unrelated skills not falsely matched (preventing false positives)
// ============================================================================
{
  const testCareer: CareerDefinition = {
    id: "data-admin",
    title: "Database Administrator",
    industry: "Information Technology",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: ["Database Management", "SQL Query Optimization"],
    matched_categories: ["Information Technology"],
    preferred_certifications: ["Oracle Certified Associate"],
    summary: "Manages relational databases.",
    required_skills: ["Data Backup & Recovery", "Schema Design"],
  };

  const supplyChainTranslation: TranslationResponse = {
    status: "sufficient",
    summary: "Supply chain and facility officer.",
    skills: [
      // Only shares common structural qualifier "Management", completely unrelated domain
      {
        civilian_skill: "Supply Chain Management",
        category: "Logistics",
        description: "Supervised warehouse material distribution and motor pool parts tracking.",
        evidence_quote: "supervised warehouse material distribution",
      },
    ],
  };

  const result = analyzeSkillGap(supplyChainTranslation, testCareer);
  const dbReq = result.requirements.find(
    (r) => r.requirement_name === "Database Management"
  );

  assert(dbReq, "Database Management requirement must exist");
  assert.strictEqual(
    dbReq.classification,
    "not_yet_demonstrated",
    "Sharing only generic qualifier 'management' must NOT trigger demonstrated or needs_assessment"
  );
  console.log("✓ Test 4 Passed: Generic qualifiers do not create false positive matches.");
}

// ============================================================================
// TEST 5: Similar but non-equivalent skill names handled accurately
// ============================================================================
{
  const testCareer: CareerDefinition = {
    id: "shift-lead",
    title: "Shift Operations Lead",
    industry: "Operations",
    seniority_level: "Mid",
    min_education_rank: 3,
    core_competencies: ["Shift Supervision", "Team Coordination"],
    matched_categories: ["Operations Management"],
    preferred_certifications: ["OSHA 30"],
    summary: "Coordinates frontline shifts.",
    required_skills: ["Team Leadership", "Standard Operating Procedures (SOP)"],
  };

  const leadershipTranslation: TranslationResponse = {
    status: "sufficient",
    summary: "Team leader with strong people management.",
    skills: [
      {
        civilian_skill: "Team Leadership",
        category: "Leadership",
        description: "Directly led a 12-person tactical infantry platoon.",
        evidence_quote: "directly led a 12-person tactical infantry platoon",
      },
    ],
  };

  const result = analyzeSkillGap(leadershipTranslation, testCareer);

  // Exact / strong match on "Team Leadership"
  const leadershipReq = result.requirements.find(
    (r) => r.requirement_name === "Team Leadership"
  );
  assert(leadershipReq);
  assert.strictEqual(leadershipReq.classification, "demonstrated");

  // "Shift Supervision" does NOT match "Team Leadership"
  const shiftReq = result.requirements.find(
    (r) => r.requirement_name === "Shift Supervision"
  );
  assert(shiftReq);
  assert.strictEqual(shiftReq.classification, "not_yet_demonstrated");

  // "Team Coordination" shares single substantive token "team" with "Team Leadership" -> needs_assessment
  const coordReq = result.requirements.find(
    (r) => r.requirement_name === "Team Coordination"
  );
  assert(coordReq);
  assert.strictEqual(coordReq.classification, "needs_assessment");
  console.log("✓ Test 5 Passed: Distinguishes exact vs related vs non-equivalent skills.");
}

// ============================================================================
// TEST 6: Evidence quotes strictly grounded in original translation
// ============================================================================
{
  const opsManager = CAREER_CATALOG.find((c) => c.id === "operations-manager")!;
  assert(opsManager);

  const quote1 = "coordinated quarterly logistics distribution across garrisons";
  const quote2 = "chaired cross-functional project teams during tactical exercises";

  const translation: TranslationResponse = {
    status: "sufficient",
    summary: "Operations veteran.",
    skills: [
      {
        civilian_skill: "Cross-Functional Leadership",
        category: "Operations Management",
        description: "Chaired multi-disciplinary teams in planning operations.",
        evidence_quote: quote2,
      },
      {
        civilian_skill: "Resource Allocation",
        category: "Operations Management",
        description: "Coordinated logistics distribution across garrisons.",
        evidence_quote: quote1,
      },
    ],
  };

  const result = analyzeSkillGap(translation, opsManager);
  const matchedRequirements = result.requirements.filter(
    (r) => r.classification === "demonstrated" || r.classification === "needs_assessment"
  );

  assert(matchedRequirements.length > 0, "Should have matched requirements");
  for (const req of matchedRequirements) {
    assert(
      req.evidence_quote === quote1 || req.evidence_quote === quote2,
      `Evidence quote must strictly match veteran's translation quotes, got: ${req.evidence_quote}`
    );
  }
  console.log("✓ Test 6 Passed: Evidence quotes are strictly grounded and never fabricated.");
}

// ============================================================================
// TEST 7: Correct summary counts and readiness score calculation
// ============================================================================
{
  const targetCareer = CAREER_CATALOG[0];
  const translation: TranslationResponse = {
    status: "sufficient",
    summary: "Mixed skills veteran.",
    skills: [
      {
        civilian_skill: targetCareer.required_skills[0] || "Process Improvement",
        category: "Operations Management",
        description: "Standard process optimization and quality audits.",
        evidence_quote: "process optimization and audits",
      },
    ],
  };

  const result = analyzeSkillGap(translation, targetCareer);

  // Mathematical integrity checks
  assert.strictEqual(
    result.total_requirements,
    targetCareer.core_competencies.length + targetCareer.required_skills.length
  );
  assert.strictEqual(
    result.total_requirements,
    result.demonstrated_count +
      result.needs_assessment_count +
      result.not_yet_demonstrated_count
  );
  assert.strictEqual(
    result.readiness_percentage,
    Math.round((result.demonstrated_count / result.total_requirements) * 100)
  );
  assert(
    result.readiness_percentage >= 0 && result.readiness_percentage <= 100,
    "Readiness percentage must be bounded between 0 and 100"
  );
  console.log("✓ Test 7 Passed: Summary counts and readiness percentages compute accurately.");
}

// ============================================================================
// TEST 8: Loop through all 24 careers in CAREER_CATALOG
// ============================================================================
{
  assert.strictEqual(
    CAREER_CATALOG.length,
    24,
    "Catalogue must contain exactly 24 civilian careers"
  );

  const testProfiles: (TranslationResponse | null | undefined)[] = [
    null,
    undefined,
    {
      status: "insufficient",
      summary: "Profile has insufficient detail to extract skills.",
      skills: [],
    },
    {
      status: "sufficient",
      summary: "Broad multi-disciplinary operational experience.",
      skills: [
        {
          civilian_skill: "Operational Planning",
          category: "Operations Management",
          description: "Prepared detailed operational contingency plans.",
          evidence_quote: "prepared operational contingency plans",
        },
        {
          civilian_skill: "Physical Security",
          category: "Corporate Security",
          description: "Oversaw access control and perimeter surveillance.",
          evidence_quote: "oversaw access control and perimeter",
        },
        {
          civilian_skill: "Supply Chain Operations",
          category: "Logistics",
          description: "Managed logistics depot movement and shipping audits.",
          evidence_quote: "managed logistics depot movement",
        },
      ],
    },
  ];

  for (const career of CAREER_CATALOG) {
    for (const profile of testProfiles) {
      const result = analyzeSkillGap(profile, career);

      assert.strictEqual(result.career_id, career.id);
      assert.strictEqual(result.career_title, career.title);
      assert.strictEqual(result.industry, career.industry);
      assert.strictEqual(
        result.total_requirements,
        career.core_competencies.length + career.required_skills.length
      );
      assert.strictEqual(
        result.total_requirements,
        result.demonstrated_count +
          result.needs_assessment_count +
          result.not_yet_demonstrated_count
      );
      assert(
        !isNaN(result.readiness_percentage),
        `Readiness score for ${career.id} must be a valid number`
      );
      assert(
        result.requirements.length === result.total_requirements,
        `Requirements length must match total for ${career.id}`
      );

      // Verify every requirement has an id and valid classification
      for (const req of result.requirements) {
        assert(req.id, "Requirement must have an ID");
        assert(
          ["demonstrated", "needs_assessment", "not_yet_demonstrated"].includes(
            req.classification
          ),
          `Invalid classification: ${req.classification}`
        );
        assert(req.explanation.length > 5, "Explanation must be populated");
      }
    }
  }
  console.log("✓ Test 8 Passed: All 24 careers tested across 4 profile variants with zero failures.");
}

console.log("\n=======================================================");
console.log("ALL 8 SKILL GAP ANALYZER TEST SUITES PASSED SUCCESSFULLY!");
console.log("=======================================================");
