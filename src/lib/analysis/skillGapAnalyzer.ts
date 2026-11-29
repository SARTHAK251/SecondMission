import type { CareerDefinition } from "@/types/career";
import type { TranslationResponse, SkillItem } from "@/lib/validations/translation";
import type {
  CareerSkillRequirement,
  SkillClassification,
  SkillGapAnalysisResult,
} from "@/types/analysis";

/**
 * Common structural words or generic qualifiers that alone do not substantiate
 * a domain-specific skill relationship (e.g. sharing only "management" or "operations").
 */
const COMMON_QUALIFIERS = new Set([
  "management",
  "operations",
  "operational",
  "skills",
  "skill",
  "system",
  "systems",
  "support",
  "services",
  "general",
  "basic",
  "advanced",
  "procedures",
  "procedure",
  "protocol",
  "protocols",
  "level",
  "related",
  "specialist",
]);

/**
 * Normalizes text for clean tokenization and comparison.
 */
function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts meaningful tokens from a phrase (length >= 3).
 */
function extractTokens(phrase: string): string[] {
  return normalize(phrase)
    .split(" ")
    .filter((w) => w.length >= 3);
}

/**
 * Checks whether two phrases share significant conceptual or keyword overlap
 * suitable for declaring a skill "demonstrated".
 */
export function isDemonstratedMatch(
  requirementName: string,
  civilianSkill: string
): boolean {
  const normReq = normalize(requirementName);
  const normSkill = normalize(civilianSkill);

  if (!normReq || !normSkill) return false;
  if (normReq === normSkill) return true;

  // Substring check for substantial phrases (at least 6 characters)
  if (normReq.length >= 6 && normSkill.includes(normReq)) return true;
  if (normSkill.length >= 6 && normReq.includes(normSkill)) return true;

  const tokensReq = extractTokens(normReq);
  const tokensSkill = extractTokens(normSkill);

  const setSkill = new Set(tokensSkill);

  let sharedCount = 0;
  let sharedSubstantiveCount = 0;

  for (const token of tokensReq) {
    if (setSkill.has(token)) {
      sharedCount++;
      if (!COMMON_QUALIFIERS.has(token)) {
        sharedSubstantiveCount++;
      }
    }
  }

  // If both are multi-token phrases, require either 2+ shared tokens with at least 1 substantive token,
  // or all tokens of one phrase contained in the other
  if (tokensReq.length > 1 && tokensSkill.length > 1) {
    if (sharedCount >= 2 && sharedSubstantiveCount >= 1) {
      return true;
    }
    const allReqInSkill = tokensReq.every((t) => setSkill.has(t));
    if (allReqInSkill) return true;
  }

  // If one is a single token phrase, require that token to be substantive and shared
  if ((tokensReq.length === 1 || tokensSkill.length === 1) && sharedSubstantiveCount >= 1) {
    return true;
  }

  return false;
}

/**
 * Evaluates whether a translated skill item provides partial/related evidence
 * for a requirement, qualifying it for "needs_assessment".
 */
export function checkPartialEvidence(
  requirementName: string,
  item: SkillItem,
  careerCategories: string[]
): { isPartial: boolean; reason: string } {
  const normReq = normalize(requirementName);
  const reqTokens = extractTokens(normReq);
  const substantiveReqTokens = reqTokens.filter((t) => !COMMON_QUALIFIERS.has(t));

  const normSkill = normalize(item.civilian_skill);
  const skillTokens = new Set(extractTokens(normSkill));

  // 1. Check substantive token overlap in skill name (e.g. "Incident" in "Emergency Incident Management")
  for (const token of substantiveReqTokens) {
    if (token.length >= 4 && skillTokens.has(token)) {
      return {
        isPartial: true,
        reason: `Shares related core competency "${token}" with translated skill "${item.civilian_skill}". Further assessment recommended to confirm full civilian application.`,
      };
    }
  }

  // 2. Check if the requirement or its substantive tokens appear in the skill description
  const normDesc = normalize(item.description);
  if (normReq.length >= 6 && normDesc.includes(normReq)) {
    return {
      isPartial: true,
      reason: `Contextual application identified in background: "${item.civilian_skill}". Verification recommended to confirm formal competency.`,
    };
  }

  // Substantive keyword presence in description (at least 2 substantive tokens, or 1 token if requirement has only 1)
  let descMatchCount = 0;
  const matchedTokens: string[] = [];
  for (const token of substantiveReqTokens) {
    if (token.length >= 4 && normDesc.includes(token)) {
      descMatchCount++;
      matchedTokens.push(token);
    }
  }

  if (
    (substantiveReqTokens.length >= 2 && descMatchCount >= 2) ||
    (substantiveReqTokens.length === 1 && descMatchCount >= 1)
  ) {
    return {
      isPartial: true,
      reason: `Practical experience related to ${matchedTokens.join(" and ")} noted in "${item.civilian_skill}". Further assessment recommended to evaluate depth.`,
    };
  }

  // 3. Category alignment check with at least 1 substantive token in description
  const normCat = normalize(item.category);
  const categoryAligned = careerCategories.some((cat) => {
    const normC = normalize(cat);
    return normCat.includes(normC) || normC.includes(normCat);
  });

  if (categoryAligned && descMatchCount >= 1) {
    return {
      isPartial: true,
      reason: `Aligned within "${item.category}" domain with related operational background. Verification recommended to confirm competency scope.`,
    };
  }

  return { isPartial: false, reason: "" };
}

/**
 * Classifies a single career requirement against the veteran's translated skills.
 */
function evaluateRequirement(
  id: string,
  requirementName: string,
  requirementType: "core_competency" | "required_skill",
  skills: SkillItem[],
  careerCategories: string[]
): CareerSkillRequirement {
  // First pass: Check for direct / demonstrated match
  for (const item of skills) {
    if (isDemonstratedMatch(requirementName, item.civilian_skill)) {
      return {
        id,
        requirement_name: requirementName,
        requirement_type: requirementType,
        classification: "demonstrated",
        explanation: `Demonstrated through translated civilian skill "${item.civilian_skill}".`,
        related_skill: item.civilian_skill,
        evidence_quote: item.evidence_quote,
      };
    }
  }

  // Second pass: Check for partial evidence / needs assessment
  for (const item of skills) {
    const { isPartial, reason } = checkPartialEvidence(
      requirementName,
      item,
      careerCategories
    );
    if (isPartial) {
      return {
        id,
        requirement_name: requirementName,
        requirement_type: requirementType,
        classification: "needs_assessment",
        explanation: reason,
        related_skill: item.civilian_skill,
        evidence_quote: item.evidence_quote,
      };
    }
  }

  // Third pass: No evidence found
  return {
    id,
    requirement_name: requirementName,
    requirement_type: requirementType,
    classification: "not_yet_demonstrated",
    explanation: `No relevant evidence for "${requirementName}" found in the available profile. This skill has not yet been demonstrated.`,
  };
}

/**
 * Generates an honest, grounded narrative summary of the gap analysis.
 */
function generateSummaryNarrative(
  total: number,
  demonstrated: number,
  needsAssessment: number,
  notYetDemonstrated: number,
  careerTitle: string
): string {
  if (total === 0) {
    return `No specific skill requirements found for ${careerTitle}.`;
  }

  if (demonstrated === total) {
    return `All ${total} requirements are demonstrated in your translated profile for ${careerTitle}.`;
  }

  if (demonstrated === 0 && needsAssessment === 0) {
    return `No requirements have been demonstrated yet in your available profile for ${careerTitle}. Targeted transition preparation is recommended.`;
  }

  const parts: string[] = [];
  parts.push(`${demonstrated} of ${total} requirements demonstrated`);

  if (needsAssessment > 0) {
    parts.push(`${needsAssessment} require further assessment`);
  }

  if (notYetDemonstrated > 0) {
    parts.push(`${notYetDemonstrated} have not yet been demonstrated in your profile`);
  }

  return `${parts.join(", ")}.`;
}

/**
 * Performs a deterministic Skill Gap Analysis comparing a veteran's translated skills
 * against the requirements of a selected civilian CareerDefinition.
 *
 * @param translation Active validated translation response, or null/undefined
 * @param career The target civilian CareerDefinition
 * @returns Deterministic SkillGapAnalysisResult
 */
export function analyzeSkillGap(
  translation: TranslationResponse | null | undefined,
  career: CareerDefinition
): SkillGapAnalysisResult {
  if (!career || !career.id) {
    throw new Error("Invalid or missing CareerDefinition provided to analyzeSkillGap.");
  }

  const coreCompetencies = career.core_competencies || [];
  const requiredSkills = career.required_skills || [];
  const careerCategories = career.matched_categories || [];

  const validSkills: SkillItem[] =
    translation &&
    translation.status === "sufficient" &&
    Array.isArray(translation.skills)
      ? translation.skills
      : [];

  const evaluatedRequirements: CareerSkillRequirement[] = [];

  // Evaluate Core Competencies
  coreCompetencies.forEach((comp, idx) => {
    evaluatedRequirements.push(
      evaluateRequirement(
        `comp-${idx}`,
        comp,
        "core_competency",
        validSkills,
        careerCategories
      )
    );
  });

  // Evaluate Required Skills
  requiredSkills.forEach((skill, idx) => {
    evaluatedRequirements.push(
      evaluateRequirement(
        `skill-${idx}`,
        skill,
        "required_skill",
        validSkills,
        careerCategories
      )
    );
  });

  const total = evaluatedRequirements.length;
  let demonstratedCount = 0;
  let needsAssessmentCount = 0;
  let notYetDemonstratedCount = 0;

  for (const req of evaluatedRequirements) {
    if (req.classification === "demonstrated") {
      demonstratedCount++;
    } else if (req.classification === "needs_assessment") {
      needsAssessmentCount++;
    } else {
      notYetDemonstratedCount++;
    }
  }

  const readinessPercentage =
    total > 0 ? Math.round((demonstratedCount / total) * 100) : 0;

  const summary =
    validSkills.length === 0
      ? `No translated skill profile available to assess requirements for ${career.title}.`
      : generateSummaryNarrative(
          total,
          demonstratedCount,
          needsAssessmentCount,
          notYetDemonstratedCount,
          career.title
        );

  return {
    career_id: career.id,
    career_title: career.title,
    industry: career.industry,
    total_requirements: total,
    demonstrated_count: demonstratedCount,
    needs_assessment_count: needsAssessmentCount,
    not_yet_demonstrated_count: notYetDemonstratedCount,
    readiness_percentage: readinessPercentage,
    requirements: evaluatedRequirements,
    summary,
  };
}
