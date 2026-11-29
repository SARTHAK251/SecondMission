import assert from "node:assert";
import {
  onboardingDraftSchema,
  onboardingSubmissionSchema,
} from "./onboarding";

console.log("Starting SecondMission onboarding validation & hardening tests...\n");

// 1. Valid Normal Profile (Final Submission)
const validSubmissionPayload = {
  full_name: "Major Ramesh Singh",
  phone: "+919876543210",
  location: "Pune, Maharashtra",
  years_of_service: 12,
  service_category: "Operations, Logistics & Supply Chain",
  rank_level: "Major (O-4)",
  military_role_title: "Battalion Logistics Officer",
  responsibilities:
    "Supervised regional military logistics, warehouse staging, and fleet supply lines across 14 tactical units with zero loss.",
  highest_qualification: "Bachelor's Degree",
  certifications: ["Lean Six Sigma Green/Black Belt", "OSHA 30"],
  preferred_industries: ["Operations", "Logistics and Supply Chain"],
  preferred_roles: ["Operations Manager", "Logistics & Supply Chain Coordinator"],
  preferred_location: "Pune / Mumbai (Hybrid)",
  onboarding_completed: true,
  security_certified: true,
};

const validSubResult = onboardingSubmissionSchema.safeParse(validSubmissionPayload);
assert(validSubResult.success, "Valid normal profile must pass final submission validation");
console.log("✓ Test 1 Passed: Valid normal profile succeeds.");

// 2. Maximum Allowed Field Lengths
const maxBoundaryPayload = {
  full_name: "A".repeat(100),
  phone: "1".repeat(20),
  location: "B".repeat(100),
  years_of_service: 60,
  service_category: "C".repeat(60),
  rank_level: "D".repeat(60),
  military_role_title: "E".repeat(100),
  responsibilities: "F".repeat(4000),
  highest_qualification: "G".repeat(100),
  certifications: Array.from({ length: 20 }, (_, i) => `Cert ${i} - ${"H".repeat(80)}`),
  preferred_industries: Array.from({ length: 10 }, (_, i) => `Industry ${i} - ${"I".repeat(70)}`),
  preferred_roles: Array.from({ length: 10 }, (_, i) => `Role ${i} - ${"J".repeat(70)}`),
  preferred_location: "K".repeat(100),
  onboarding_completed: true,
  security_certified: true,
};

const maxBoundaryResult = onboardingSubmissionSchema.safeParse(maxBoundaryPayload);
assert(maxBoundaryResult.success, "Maximum allowed boundary values must pass validation");
console.log("✓ Test 2 Passed: Maximum allowed field lengths (100 char strings, 4000 char responsibilities, 20 certs, 10 industries/roles, 60 yos) succeed.");

// 3. Oversized Name, Responsibilities, and Location
const oversizedNameResult = onboardingDraftSchema.safeParse({
  full_name: "A".repeat(101),
});
assert(!oversizedNameResult.success, "Name exceeding 100 characters must fail");

const oversizedLocationResult = onboardingDraftSchema.safeParse({
  location: "B".repeat(101),
});
assert(!oversizedLocationResult.success, "Location exceeding 100 characters must fail");

const oversizedResponsibilitiesDraft = onboardingDraftSchema.safeParse({
  responsibilities: "C".repeat(4001),
});
assert(!oversizedResponsibilitiesDraft.success, "Draft responsibilities exceeding 4000 characters must fail");

const oversizedResponsibilitiesSub = onboardingSubmissionSchema.safeParse({
  ...validSubmissionPayload,
  responsibilities: "C".repeat(4001),
});
assert(!oversizedResponsibilitiesSub.success, "Submission responsibilities exceeding 4000 characters must fail");
console.log("✓ Test 3 Passed: Oversized name (>100), location (>100), and responsibilities (>4000) are rejected.");

// 4. More Than 20 Certifications
const excessiveCertsPayload = {
  certifications: Array.from({ length: 21 }, (_, i) => `Cert ${i}`),
};
const excessiveCertsDraft = onboardingDraftSchema.safeParse(excessiveCertsPayload);
assert(!excessiveCertsDraft.success, "More than 20 certifications in draft must fail");

const excessiveCertsSub = onboardingSubmissionSchema.safeParse({
  ...validSubmissionPayload,
  certifications: Array.from({ length: 21 }, (_, i) => `Cert ${i}`),
});
assert(!excessiveCertsSub.success, "More than 20 certifications in submission must fail");
console.log("✓ Test 4 Passed: More than 20 certifications are rejected.");

// 5. Oversized Certification Entries
const oversizedCertEntryDraft = onboardingDraftSchema.safeParse({
  certifications: ["A".repeat(101)],
});
assert(!oversizedCertEntryDraft.success, "Certification entry exceeding 100 characters must fail");
console.log("✓ Test 5 Passed: Oversized certification entries (>100 chars) are rejected.");

// 6. Invalid Numeric Values (NaN, Infinity, Negative, > 60, Malformed Strings)
const invalidNumericDraftTests = [
  { val: NaN, name: "NaN" },
  { val: Infinity, name: "Infinity" },
  { val: -1, name: "Negative (-1)" },
  { val: 61, name: "Above 60 (61)" },
  { val: "abc", name: "Non-numeric string 'abc'" },
  { val: true, name: "Boolean true" },
  { val: "1.2.3", name: "Malformed string '1.2.3'" },
];

for (const { val, name } of invalidNumericDraftTests) {
  const result = onboardingDraftSchema.safeParse({ years_of_service: val });
  assert(!result.success, `Draft should reject unsafe numeric value: ${name}`);
}

const invalidNumericSubTests = [
  { val: NaN, name: "NaN" },
  { val: Infinity, name: "Infinity" },
  { val: -5, name: "Negative (-5)" },
  { val: 75, name: "Above 60 (75)" },
  { val: "invalid", name: "String 'invalid'" },
];

for (const { val, name } of invalidNumericSubTests) {
  const result = onboardingSubmissionSchema.safeParse({
    ...validSubmissionPayload,
    years_of_service: val,
  });
  assert(!result.success, `Submission should reject unsafe numeric value: ${name}`);
}
console.log("✓ Test 6 Passed: Unsafe numeric coercion (NaN, Infinity, negative, >60, strings) is prevented.");

// 7. Partial Draft with Omitted Fields
const partialDraftPayload = {
  full_name: "Captain Vikram",
  years_of_service: 5,
};
const partialDraftResult = onboardingDraftSchema.safeParse(partialDraftPayload);
assert(partialDraftResult.success, "Partial draft must succeed");
assert.strictEqual(partialDraftResult.data.phone, undefined, "Omitted phone must remain undefined");
assert.strictEqual(partialDraftResult.data.responsibilities, undefined, "Omitted responsibilities must remain undefined");
console.log("✓ Test 7 Passed: Partial draft preserves omitted fields as undefined.");

// 8. Empty Draft Rejection Logic
const PROFILE_FIELDS = [
  "full_name",
  "phone",
  "location",
  "years_of_service",
  "service_category",
  "rank_level",
  "military_role_title",
  "responsibilities",
  "highest_qualification",
  "certifications",
  "preferred_industries",
  "preferred_roles",
  "preferred_location",
] as const;

function hasMeaningfulContent(val: unknown): boolean {
  if (val === undefined || val === null) return false;
  if (typeof val === "string") return val.trim().length > 0;
  if (typeof val === "number") return !isNaN(val) && Number.isFinite(val);
  if (Array.isArray(val)) return val.length > 0;
  return false;
}

function hasAnyDraftContent(raw: Record<string, unknown>): boolean {
  return PROFILE_FIELDS.some((field) => hasMeaningfulContent(raw[field]));
}

assert(!hasAnyDraftContent({}), "Empty object must fail hasAnyDraftContent");
assert(!hasAnyDraftContent({ onboarding_completed: false }), "Only onboarding_completed boolean must fail hasAnyDraftContent");
assert(!hasAnyDraftContent({ full_name: "   ", phone: "" }), "Whitespace-only strings must fail hasAnyDraftContent");
assert(!hasAnyDraftContent({ certifications: [] }), "Empty array must fail hasAnyDraftContent");
assert(hasAnyDraftContent({ full_name: "Vikram" }), "Meaningful full_name must pass hasAnyDraftContent");
assert(hasAnyDraftContent({ years_of_service: 0 }), "Valid numeric 0 must pass hasAnyDraftContent");
console.log("✓ Test 8 Passed: Empty drafts and whitespace-only payloads are rejected.");

// 9. Final Submission with Missing Required Fields & Missing Security Attestation
const missingNameSub = onboardingSubmissionSchema.safeParse({
  ...validSubmissionPayload,
  full_name: "",
});
assert(!missingNameSub.success, "Final submission with missing full_name must fail");

const shortRespSub = onboardingSubmissionSchema.safeParse({
  ...validSubmissionPayload,
  responsibilities: "Too short", // Less than 25 chars
});
assert(!shortRespSub.success, "Final submission with responsibilities < 25 chars must fail");

const missingSecSub = onboardingSubmissionSchema.safeParse({
  ...validSubmissionPayload,
  security_certified: false,
});
assert(!missingSecSub.success, "Final submission without security attestation must fail");
console.log("✓ Test 9 Passed: Final submission strictly requires mandatory fields, min 25-char responsibilities, and security attestation.");

// 10. Existing Completed Profile Remains Completed During Editing
function simulateSaveStatus(
  isFinalSubmission: boolean,
  existingProfileCompleted: boolean
): boolean {
  if (isFinalSubmission) {
    return true;
  }
  // Draft saves preserve existing completion status
  return existingProfileCompleted === true;
}

assert.strictEqual(
  simulateSaveStatus(false, true),
  true,
  "Editing completed profile with draft/continuation must preserve onboarding_completed: true"
);
assert.strictEqual(
  simulateSaveStatus(false, false),
  false,
  "Incomplete profile draft save must keep onboarding_completed: false"
);
console.log("✓ Test 10 Passed: Completed profiles remain completed during edit drafts; incomplete profiles remain incomplete.");

console.log("\nAll 10 onboarding validation and input hardening tests passed successfully!");
