import assert from "node:assert/strict";
import type { JobListing } from "@/types/job";
import type { SkillItem } from "@/lib/validations/translation";
import {
  matchJobListing,
  rankJobsByScore,
  extractJobRequirements,
  isDemonstratedMatch,
  PROFILE_ALIGNMENT_DISCLAIMER,
} from "./jobMatcher";

console.log("Starting SecondMission Intelligent Job Matching Engine tests...\n");

// Reusable mock skills
const mockLogisticsSkills: SkillItem[] = [
  {
    civilian_skill: "Supply Chain & Logistics Management",
    category: "Logistics and Supply Chain",
    description:
      "Directed end-to-end multi-modal convoy logistics, inventory warehousing, and equipment distribution.",
    evidence_quote: "Directed end-to-end multi-modal convoy logistics",
  },
  {
    civilian_skill: "Cross-Functional Team Leadership",
    category: "Operations Management",
    description:
      "Commanded and supervised 45 personnel across multi-echelon field operational missions.",
    evidence_quote: "Commanded and supervised 45 personnel",
  },
  {
    civilian_skill: "Operational Planning & Risk Assessment",
    category: "Operations Management",
    description:
      "Formulated standard operating procedures, safety risk mitigation, and contingency execution plans.",
    evidence_quote: "Formulated standard operating procedures",
  },
  {
    civilian_skill: "Fleet & Asset Maintenance Control",
    category: "Maintenance and Facilities",
    description:
      "Oversaw lifecycle maintenance protocols for heavy vehicle fleet and specialized mechanical assets.",
    evidence_quote: "Oversaw lifecycle maintenance protocols",
  },
];

const mockCyberSkills: SkillItem[] = [
  {
    civilian_skill: "Network Security & Vulnerability Management",
    category: "Information Technology",
    description:
      "Administered secure communications networks, firewall configurations, and intrusion detection systems.",
    evidence_quote: "Administered secure communications networks",
  },
  {
    civilian_skill: "Incident Response & Disaster Recovery",
    category: "Information Technology",
    description:
      "Led cyber incident triage, threat containment, and disaster recovery simulation protocols.",
    evidence_quote: "Led cyber incident triage and threat containment",
  },
];

// Helper to build job listing
function createTestJob(overrides: Partial<JobListing> = {}): JobListing {
  return {
    id: "test_job_1",
    provider: "adzuna",
    provider_id: "adzuna_1",
    title: "Supply Chain Logistics Manager",
    company: "Tata Logistics",
    location: "Mumbai, Maharashtra",
    description_snippet:
      "Seeking a candidate with strong experience in supply chain & logistics management, operational planning, resource allocation, and team leadership.",
    salary: "₹ 12,00,000 / year",
    salary_min: 1200000,
    salary_max: 1200000,
    salary_currency: "INR",
    employment_type: "Full-time",
    source: "Adzuna India",
    original_url: "https://www.adzuna.in/land/ad/1",
    updated_at: "2026-11-20T10:00:00Z",
    attribution: {
      provider: "adzuna",
      text: "Jobs by Adzuna",
      url: "https://www.adzuna.com",
      requires_badge: true,
    },
    ...overrides,
  };
}

// ============================================================================
// TEST 1: Strong skill match produces High Alignment score
// ============================================================================
{
  const job = createTestJob({
    title: "Supply Chain Logistics Manager",
    description_snippet:
      "Requires proven experience in supply chain & logistics management, operational planning, fleet & asset maintenance control, and cross-functional team leadership.",
  });

  const match = matchJobListing(job, mockLogisticsSkills);

  assert.ok(match.score >= 75, `Expected score >= 75, got ${match.score}`);
  assert.equal(match.tier, "High Alignment");
  assert.ok(
    match.matched_skills.includes("Supply Chain & Logistics Management"),
    "Expected Supply Chain skill to be matched"
  );
  assert.ok(
    match.matched_skills.includes("Operational Planning & Risk Assessment"),
    "Expected Operational Planning to be matched"
  );
  assert.ok(match.requirements.some((r) => r.classification === "demonstrated"));
  console.log(`✓ Test 1 Passed: Strong match scored ${match.score}% (High Alignment)`);
}

// ============================================================================
// TEST 2: Partial matches correctly classified as needs_assessment
// ============================================================================
{
  const job = createTestJob({
    title: "Warehouse Facility Supervisor",
    description_snippet:
      "Oversee facility operations, safety compliance protocols, and vendor contracts management across distribution centers.",
  });

  const match = matchJobListing(job, mockLogisticsSkills);

  const needsAssessment = match.requirements.filter(
    (r) => r.classification === "needs_assessment"
  );
  assert.ok(
    needsAssessment.length > 0,
    "Expected at least one requirement classified as needs_assessment"
  );
  assert.ok(
    needsAssessment.some((r) => r.explanation.includes("recommended")),
    "Expected explanation to recommend verification"
  );
  console.log("✓ Test 2 Passed: Partial evidence triggers needs_assessment with constructive note");
}

// ============================================================================
// TEST 3: Insufficient job description conservatively bounds score (Confidence: low)
// ============================================================================
{
  const sparseJob = createTestJob({
    title: "Logistics Lead",
    description_snippet: "Immediate opening. Apply now.",
  });

  const match = matchJobListing(sparseJob, mockLogisticsSkills);

  assert.equal(match.confidence, "low");
  assert.ok(
    match.score <= 35,
    `Expected sparse description score <= 35, got ${match.score}`
  );
  assert.ok(
    match.summary.includes("limited requirement details"),
    "Expected summary to note limited requirement details"
  );
  console.log(`✓ Test 3 Passed: Insufficient description conservatively bounded to ${match.score}% (low confidence)`);
}

// ============================================================================
// TEST 4: Missing or insufficient veteran translation handled gracefully
// ============================================================================
{
  const job = createTestJob();

  // Test null skills
  const matchNull = matchJobListing(job, null);
  assert.equal(matchNull.score, 0);
  assert.equal(matchNull.tier, "Low Alignment");
  assert.equal(matchNull.confidence, "low");
  assert.ok(matchNull.summary.includes("Complete AI skill translation"));

  // Test empty array skills
  const matchEmpty = matchJobListing(job, []);
  assert.equal(matchEmpty.score, 0);
  assert.equal(matchEmpty.tier, "Low Alignment");
  console.log("✓ Test 4 Passed: Missing translation handled gracefully with 0 score and helpful prompt");
}

// ============================================================================
// TEST 5: Unknown/unmentioned requirements classified as not_yet_demonstrated
// (Never claims an unmentioned skill is definitely absent)
// ============================================================================
{
  // Cyber job evaluated against pure logistics profile
  const cyberJob = createTestJob({
    title: "Penetration Tester",
    description_snippet:
      "Conduct ethical hacking, network security audits, vulnerability assessments, and penetration testing on enterprise servers.",
  });

  const match = matchJobListing(cyberJob, mockLogisticsSkills);

  const notDemonstrated = match.requirements.filter(
    (r) => r.classification === "not_yet_demonstrated"
  );
  assert.ok(notDemonstrated.length > 0);

  // Check language: must say "Not yet demonstrated in current profile"
  for (const item of notDemonstrated) {
    assert.ok(
      item.explanation.includes("Not yet demonstrated in current profile"),
      `Expected careful phrasing, got: ${item.explanation}`
    );
    assert.ok(
      !item.explanation.toLowerCase().includes("lacks"),
      "Must not say veteran lacks skill"
    );
    assert.ok(
      !item.explanation.toLowerCase().includes("absent"),
      "Must not say skill is absent"
    );
  }
  console.log("✓ Test 5 Passed: Unknown requirements phrased constructively without claiming definite absence");
}

// ============================================================================
// TEST 6: Generic soft terms (leadership) protected and not rewarded without evidence
// ============================================================================
{
  const jobWithGeneric = createTestJob({
    title: "Team Coordinator",
    description_snippet:
      "Candidate must have strong leadership, general management, and communication skills.",
  });

  // Profile with NO leadership evidence
  const technicalOnlySkills: SkillItem[] = [
    {
      civilian_skill: "Database Scripting & Data Extraction",
      category: "Information Technology",
      description: "Wrote SQL queries and automated reporting extracts.",
      evidence_quote: "Wrote SQL queries and automated reporting",
    },
  ];

  const matchWithoutLeadership = matchJobListing(jobWithGeneric, technicalOnlySkills);
  const leadershipReq = matchWithoutLeadership.requirements.find((r) =>
    r.requirement.toLowerCase().includes("leadership")
  );

  if (leadershipReq) {
    assert.notEqual(
      leadershipReq.classification,
      "demonstrated",
      "Generic leadership should not be rewarded without concrete evidence"
    );
  }
  console.log("✓ Test 6 Passed: Generic leadership protected from false reward when evidence is absent");
}

// ============================================================================
// TEST 7: Score boundaries are strictly clamped between 0 and 100
// ============================================================================
{
  const zeroJob = createTestJob({
    title: "Neurosurgeon Clinical Lead",
    description_snippet:
      "Perform pediatric neurosurgery, cranial procedures, and oncology consultations.",
  });
  const matchZero = matchJobListing(zeroJob, mockLogisticsSkills);
  assert.ok(matchZero.score >= 0 && matchZero.score <= 100);

  const highJob = createTestJob({
    title: "Network Security Engineer",
    description_snippet:
      "Administer network security & vulnerability management, intrusion detection, incident response & disaster recovery protocols.",
  });
  const matchHigh = matchJobListing(highJob, mockCyberSkills);
  assert.ok(matchHigh.score >= 0 && matchHigh.score <= 100);
  console.log(`✓ Test 7 Passed: Score boundaries strictly verified in [0, 100] (Got ${matchZero.score} and ${matchHigh.score})`);
}

// ============================================================================
// TEST 8: Mandatory Profile Alignment Disclaimer is always included
// ============================================================================
{
  const job = createTestJob();
  const match = matchJobListing(job, mockLogisticsSkills);

  assert.equal(match.disclaimer, PROFILE_ALIGNMENT_DISCLAIMER);
  assert.ok(match.disclaimer.includes("profile and skill alignment"));
  assert.ok(match.disclaimer.includes("does not represent employment probability"));
  console.log("✓ Test 8 Passed: Mandatory profile alignment disclaimer present and verified");
}

// ============================================================================
// TEST 9: Deterministic Job Ranking (Best Match vs Recently Updated)
// ============================================================================
{
  const highMatchJob: JobListing = createTestJob({
    id: "job_high",
    title: "Supply Chain Logistics Lead",
    updated_at: "2026-11-01T00:00:00Z", // Older date
  });
  highMatchJob.match = matchJobListing(highMatchJob, mockLogisticsSkills);

  const lowMatchJob: JobListing = createTestJob({
    id: "job_low",
    title: "Clinical Nurse Specialist",
    updated_at: "2026-11-28T00:00:00Z", // Newer date
  });
  lowMatchJob.match = matchJobListing(lowMatchJob, mockLogisticsSkills);

  const list = [lowMatchJob, highMatchJob];

  // 1. Sort by Best Match
  const rankedByMatch = rankJobsByScore(list, "match");
  assert.equal(rankedByMatch[0].id, "job_high");
  assert.equal(rankedByMatch[1].id, "job_low");

  // 2. Sort by Recently Updated
  const rankedByRecent = rankJobsByScore(list, "recent");
  assert.equal(rankedByRecent[0].id, "job_low");
  assert.equal(rankedByRecent[1].id, "job_high");

  console.log("✓ Test 9 Passed: Ranking correctly prioritizes Best Match or Recently Updated");
}

// ============================================================================
// TEST 10: Provider-independent compatibility (Jooble & Adzuna)
// ============================================================================
{
  const joobleJob: JobListing = {
    id: "jooble_456",
    provider: "jooble",
    provider_id: "456",
    title: "Fleet Operations Manager",
    company: "Fleet Logistics India",
    location: "Pune, Maharashtra",
    description_snippet:
      "Looking for Fleet Operations Manager to oversee multi-vehicle fleet maintenance control, dispatch routing, and SOP compliance.",
    salary: null,
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    employment_type: "Full-time",
    source: "Jooble",
    original_url: "https://jooble.org/desc/456",
    updated_at: "2026-11-26T00:00:00Z",
    attribution: {
      provider: "jooble",
      text: "Job listing provided by Jooble",
      url: "https://jooble.org",
      requires_badge: false,
    },
  };

  const adzunaJob: JobListing = createTestJob({
    id: "adzuna_789",
    provider: "adzuna",
    title: "Logistics Operations Lead",
  });

  const joobleMatch = matchJobListing(joobleJob, mockLogisticsSkills);
  const adzunaMatch = matchJobListing(adzunaJob, mockLogisticsSkills);

  assert.ok(joobleMatch.score > 50, "Jooble listing scored appropriately");
  assert.ok(adzunaMatch.score > 50, "Adzuna listing scored appropriately");
  console.log("✓ Test 10 Passed: Both Jooble and Adzuna listings scored accurately and provider-independently");
}

console.log("\n=======================================================");
console.log("ALL 10 INTELLIGENT JOB MATCHER TESTS PASSED SUCCESSFULLY!");
console.log("=======================================================\n");
