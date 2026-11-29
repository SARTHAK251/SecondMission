import type {
  JobListing,
  JobMatchResult,
  JobRequirementMatch,
  JobRequirementClassification,
} from "@/types/job";
import type { SkillItem } from "@/lib/validations/translation";
import { CAREER_CATALOG } from "@/data/careerCatalog";

/**
 * Standard disclaimer explaining that the score represents profile alignment,
 * not employment probability, hiring guarantee, or selection likelihood.
 */
export const PROFILE_ALIGNMENT_DISCLAIMER =
  "This score reflects profile and skill alignment based on your translated military background and the published job description. It does not represent employment probability, hiring guarantee, or selection likelihood.";

/**
 * Common non-substantive structural qualifiers and stop words that alone
 * do not establish domain expertise.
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
  "lead",
  "leader",
  "officer",
  "executive",
  "role",
  "candidate",
  "strong",
  "good",
  "track",
  "record",
  "ability",
  "across",
  "within",
  "working",
  "ensure",
  "ensuring",
  "including",
]);

/**
 * Standard grammatical stop words to ignore during tokenization.
 */
const STOP_WORDS = new Set([
  "and",
  "the",
  "for",
  "with",
  "from",
  "into",
  "that",
  "this",
  "have",
  "been",
  "will",
  "your",
  "must",
  "such",
  "than",
  "then",
  "also",
  "well",
  "both",
  "over",
  "under",
  "only",
  "some",
  "any",
  "about",
  "like",
]);

/**
 * Generic soft skill terms that require concrete profile evidence and receive lower scoring weight.
 */
const GENERIC_SOFT_SKILLS = new Set([
  "leadership",
  "team leadership",
  "management",
  "people management",
  "communication",
  "written communication",
  "verbal communication",
  "interpersonal skills",
  "time management",
  "problem solving",
  "adaptability",
  "work ethic",
]);

/**
 * Boilerplate hiring and promotional phrases to discard when parsing requirements.
 */
const BOILERPLATE_PHRASES = [
  "apply now",
  "urgent requirement",
  "immediate opening",
  "immediate joining",
  "walk in interview",
  "salary negotiable",
  "competitive salary",
  "best in industry",
  "years of experience",
  "year of experience",
  "candidate should have",
  "looking for candidate",
  "job description",
  "role overview",
  "key responsibilities",
  "responsibilities",
  "qualifications",
  "requirements",
];

/**
 * Pre-compiled dictionary of canonical civilian competencies derived from CAREER_CATALOG.
 */
const CANONICAL_CATALOG_COMPETENCIES: string[] = Array.from(
  new Set(
    CAREER_CATALOG.flatMap((career) => [
      ...career.core_competencies,
      ...career.required_skills,
      ...career.matched_categories,
    ])
  )
);

/**
 * Standard acronym dictionary mapping abbreviations to full civilian terms.
 */
const ACRONYM_MAP: Record<string, string[]> = {
  sop: ["standard operating procedure", "standard operating procedures"],
  kpi: ["key performance indicator", "key performance indicators"],
  sla: ["service level agreement", "service level agreements"],
  pmp: ["project management professional"],
  qa: ["quality assurance"],
  qc: ["quality control"],
  hse: ["health safety environment", "health and safety"],
  osha: ["occupational safety and health", "safety compliance"],
};

/**
 * Normalizes text for clean tokenization and comparison.
 */
export function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts meaningful tokens from a phrase (length >= 3, excluding grammatical stop words).
 */
export function extractTokens(phrase: string): string[] {
  return normalize(phrase)
    .split(" ")
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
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

  // Acronym expansion check
  for (const [acronym, expansions] of Object.entries(ACRONYM_MAP)) {
    if (normReq.includes(acronym) && expansions.some((exp) => normSkill.includes(exp))) {
      return true;
    }
    if (normSkill.includes(acronym) && expansions.some((exp) => normReq.includes(exp))) {
      return true;
    }
  }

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

  // Multi-token phrases require either 2+ shared tokens with >=1 substantive token,
  // or all tokens of one contained in the other
  if (tokensReq.length > 1 && tokensSkill.length > 1) {
    if (sharedCount >= 2 && sharedSubstantiveCount >= 1) {
      return true;
    }
    const allReqInSkill = tokensReq.every((t) => setSkill.has(t));
    if (allReqInSkill && sharedSubstantiveCount >= 1) return true;
  }

  // Single token phrases require that token to be substantive and shared
  if (
    (tokensReq.length === 1 || tokensSkill.length === 1) &&
    sharedSubstantiveCount >= 1
  ) {
    return true;
  }

  return false;
}

/**
 * Extracts relevant civilian requirements deterministically from job title and description snippet.
 * Never invents requirements; only derives them from actual text and catalog domain alignments.
 */
export function extractJobRequirements(
  title: string,
  snippet: string
): { requirements: string[]; confidence: "high" | "medium" | "low" } {
  const combinedText = `${title} ${snippet}`;
  const normCombined = normalize(combinedText);
  const normSnippet = normalize(snippet);

  // Confidence check: Assess whether job snippet provides sufficient detail
  let confidence: "high" | "medium" | "low" = "high";
  if (normSnippet.length < 50) {
    confidence = "low";
  } else if (normSnippet.length < 120) {
    confidence = "medium";
  }

  const detected = new Set<string>();

  // 1. Match canonical civilian catalog competencies appearing in the job text
  for (const comp of CANONICAL_CATALOG_COMPETENCIES) {
    const normComp = normalize(comp);
    if (normComp.length < 4) continue;

    // Substring match in normalized text
    if (normCombined.includes(normComp)) {
      detected.add(comp);
    } else {
      // Check multi-token substantive overlap (all substantive tokens present)
      const compTokens = extractTokens(normComp).filter(
        (t) => !COMMON_QUALIFIERS.has(t)
      );
      if (
        compTokens.length >= 2 &&
        compTokens.every((t) => normCombined.includes(t))
      ) {
        detected.add(comp);
      }
    }
  }

  // 2. Extract structured bullet or clause phrases from snippet (e.g., delimited by punctuation)
  const clauses = snippet
    .split(/[,;•\n\r|/]+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 5 && c.length <= 60);

  for (const rawClause of clauses) {
    let cleaned = rawClause;
    const lower = cleaned.toLowerCase();

    // Skip boilerplate phrases
    const isBoilerplate = BOILERPLATE_PHRASES.some((bp) => lower.includes(bp));
    if (isBoilerplate) continue;

    // Strip common leading action prefixes and connective words
    cleaned = cleaned
      .replace(
        /^(and|or|with|including|such as|experience in|knowledge of|proficient with|proficient in|responsible for|expertise in|skills in|ability to|must have|strong in)\s+/i,
        ""
      )
      .replace(/[.,;:!?]+$/, "")
      .trim();

    const normClause = normalize(cleaned);
    const tokens = extractTokens(normClause);

    // Only accept clauses with 2 to 5 meaningful words that contain at least one substantive token
    if (
      tokens.length >= 2 &&
      tokens.length <= 5 &&
      tokens.some((t) => !COMMON_QUALIFIERS.has(t))
    ) {
      // Capitalize clause cleanly
      const formatted = cleaned
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");

      detected.add(formatted);
    }
  }

  // 3. Fallback to extracting domain anchor from job title if detected is very sparse
  if (detected.size === 0) {
    const titleTokens = extractTokens(title).filter(
      (t) => !COMMON_QUALIFIERS.has(t)
    );
    if (titleTokens.length > 0) {
      detected.add(title.trim());
    }
  }

  // Bound extracted requirements to between 2 and 8 items
  const requirementsList = Array.from(detected).slice(0, 8);

  // Downgrade confidence if extracted requirements are sparse
  if (requirementsList.length < 2) {
    confidence = "low";
  } else if (requirementsList.length < 3 && confidence === "high") {
    confidence = "medium";
  }

  return {
    requirements: requirementsList,
    confidence,
  };
}

/**
 * Checks whether the veteran possesses concrete leadership/supervisory evidence
 * in their translated skills, avoiding unwarranted generic leadership rewards.
 */
function hasConcreteLeadershipEvidence(skills: SkillItem[]): {
  hasEvidence: boolean;
  item?: SkillItem;
} {
  const leadershipTokens = new Set([
    "lead",
    "leader",
    "leadership",
    "supervision",
    "supervise",
    "command",
    "directed",
    "directing",
    "mentor",
    "managed",
    "managing",
    "spearheaded",
    "overseeing",
    "oversaw",
  ]);

  for (const item of skills) {
    const textToCheck = `${item.civilian_skill} ${item.description} ${item.evidence_quote}`.toLowerCase();
    const tokens = extractTokens(textToCheck);
    if (tokens.some((t) => leadershipTokens.has(t))) {
      return { hasEvidence: true, item };
    }
  }
  return { hasEvidence: false };
}

/**
 * Evaluates a single job requirement against the veteran's demonstrated civilian skills.
 */
function evaluateRequirement(
  requirement: string,
  skills: SkillItem[]
): JobRequirementMatch {
  const normReq = normalize(requirement);
  const isGeneric = GENERIC_SOFT_SKILLS.has(normReq);

  // Requirement 7 Guard: For generic leadership/management terms, verify concrete leadership evidence
  if (isGeneric && normReq.includes("lead")) {
    const leadershipCheck = hasConcreteLeadershipEvidence(skills);
    if (!leadershipCheck.hasEvidence) {
      return {
        requirement,
        classification: "needs_assessment",
        explanation:
          "Generic leadership competency noted in job posting. Specific operational leadership evidence required for full verification.",
      };
    }
  }

  // 1. Check for demonstrated match across translated civilian skills
  for (const item of skills) {
    if (isDemonstratedMatch(requirement, item.civilian_skill)) {
      return {
        requirement,
        classification: "demonstrated",
        explanation: `Demonstrated through translated civilian skill "${item.civilian_skill}".`,
        related_skill: item.civilian_skill,
        evidence_quote: item.evidence_quote,
      };
    }
  }

  // 2. Check for partial evidence / needs_assessment in skill description or domain category
  const reqTokens = extractTokens(normReq).filter(
    (t) => !COMMON_QUALIFIERS.has(t)
  );

  for (const item of skills) {
    const normDesc = normalize(item.description);
    const normSkill = normalize(item.civilian_skill);
    const normCat = normalize(item.category);

    // Check substantive token presence in skill name
    const skillTokens = new Set(extractTokens(normSkill));
    const sharedSubstantive = reqTokens.filter((t) => skillTokens.has(t));

    if (sharedSubstantive.length >= 1) {
      return {
        requirement,
        classification: "needs_assessment",
        explanation: `Related foundational competency "${sharedSubstantive.join(", ")}" documented in "${item.civilian_skill}". Civilian verification recommended.`,
        related_skill: item.civilian_skill,
      };
    }

    // Check substantive token presence in skill description (including acronym expansions)
    const descMatches = reqTokens.filter((t) => {
      if (normDesc.includes(t)) return true;
      const expansions = ACRONYM_MAP[t];
      if (expansions && expansions.some((exp) => normDesc.includes(exp))) {
        return true;
      }
      return false;
    });
    if (descMatches.length >= 1) {
      return {
        requirement,
        classification: "needs_assessment",
        explanation: `Practical application related to "${descMatches.join(", ")}" identified in "${item.civilian_skill}". Further assessment recommended.`,
        related_skill: item.civilian_skill,
      };
    }

    // Check category alignment
    if (normCat.includes(normReq) || normReq.includes(normCat)) {
      return {
        requirement,
        classification: "needs_assessment",
        explanation: `Domain alignment within "${item.category}" background. Specific technical scope requires interview or credential confirmation.`,
        related_skill: item.civilian_skill,
      };
    }
  }

  // 3. Not yet demonstrated (Requirement 8: Never claim an unmentioned skill is definitely absent)
  return {
    requirement,
    classification: "not_yet_demonstrated",
    explanation:
      "Not yet demonstrated in current profile responsibilities. May be established through civilian experience, certifications, or updated profile detail.",
  };
}

/**
 * Pure deterministic matching engine.
 * Matches real job listings against veteran's translated civilian skills
 * and computes explainable profile-alignment scores.
 */
export function matchJobListing(
  job: JobListing,
  skills?: SkillItem[] | null
): JobMatchResult {
  // Gracefully handle missing or insufficient translation data
  if (!skills || !Array.isArray(skills) || skills.length === 0) {
    const { requirements, confidence } = extractJobRequirements(
      job.title,
      job.description_snippet
    );

    const mappedRequirements: JobRequirementMatch[] = requirements.map(
      (req) => ({
        requirement: req,
        classification: "not_yet_demonstrated",
        explanation:
          "Skill translation pending. Complete your AI skill translation to evaluate profile alignment.",
      })
    );

    return {
      score: 0,
      tier: "Low Alignment",
      summary:
        "No active civilian skill translation found. Complete AI skill translation to calculate personalized alignment scores.",
      matched_skills: [],
      needs_assessment_skills: [],
      remaining_requirements: requirements,
      requirements: mappedRequirements,
      confidence: "low",
      disclaimer: PROFILE_ALIGNMENT_DISCLAIMER,
    };
  }

  // 1. Extract requirements deterministically from title and description
  const { requirements: extractedReqs, confidence } = extractJobRequirements(
    job.title,
    job.description_snippet
  );

  // If no requirements could be extracted from job text at all
  if (extractedReqs.length === 0) {
    return {
      score: 15,
      tier: "Low Alignment",
      summary:
        "The published job posting lacks sufficient technical requirement detail for deep competency matching.",
      matched_skills: [],
      needs_assessment_skills: [],
      remaining_requirements: [],
      requirements: [],
      confidence: "low",
      disclaimer: PROFILE_ALIGNMENT_DISCLAIMER,
    };
  }

  // 2. Classify each extracted requirement
  const evaluations: JobRequirementMatch[] = extractedReqs.map((req) =>
    evaluateRequirement(req, skills)
  );

  const matchedSkills: string[] = [];
  const needsAssessmentSkills: string[] = [];
  const remainingReqs: string[] = [];

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const ev of evaluations) {
    const normReq = normalize(ev.requirement);
    const isGeneric = GENERIC_SOFT_SKILLS.has(normReq);
    const weight = isGeneric ? 0.5 : 1.0;

    totalWeight += weight;

    if (ev.classification === "demonstrated") {
      earnedWeight += weight * 1.0;
      if (ev.related_skill && !matchedSkills.includes(ev.related_skill)) {
        matchedSkills.push(ev.related_skill);
      }
    } else if (ev.classification === "needs_assessment") {
      earnedWeight += weight * 0.5;
      if (
        ev.related_skill &&
        !needsAssessmentSkills.includes(ev.related_skill)
      ) {
        needsAssessmentSkills.push(ev.related_skill);
      }
    } else {
      remainingReqs.push(ev.requirement);
    }
  }

  // 3. Title alignment bonus (up to 10 points if title strongly matches demonstrated skill or substantive tokens)
  let titleBonus = 0;
  const titleTokens = extractTokens(job.title).filter((t) => !COMMON_QUALIFIERS.has(t));

  for (const item of skills) {
    if (isDemonstratedMatch(job.title, item.civilian_skill)) {
      titleBonus = 10;
      break;
    }
    const skillTokens = extractTokens(item.civilian_skill);
    if (titleTokens.some((t) => skillTokens.includes(t))) {
      titleBonus = Math.max(titleBonus, 10);
    }
    const normCat = normalize(item.category);
    if (titleTokens.some((t) => normCat.includes(t))) {
      titleBonus = Math.max(titleBonus, 5);
    }
  }

  // 4. Calculate raw score
  const baseRatio = totalWeight > 0 ? earnedWeight / totalWeight : 0;
  let rawScore = Math.round(baseRatio * 90 + titleBonus);

  // 5. Requirement 12: Avoid false high scores when descriptions contain insufficient information
  if (confidence === "low") {
    // Description is very sparse (< 50 chars or < 2 reqs). Conservative bound
    rawScore = Math.min(rawScore, 35);
  } else if (confidence === "medium") {
    // Description is short (50-120 chars or 2 reqs)
    rawScore = Math.min(rawScore, 70);
  }

  // Enforce strict 0-100 score bounds
  const finalScore = Math.min(100, Math.max(0, rawScore));

  // 6. Tier determination
  let tier: JobMatchResult["tier"] = "Low Alignment";
  if (finalScore >= 75) {
    tier = "High Alignment";
  } else if (finalScore >= 50) {
    tier = "Moderate Alignment";
  } else if (finalScore >= 25) {
    tier = "Developing Alignment";
  }

  // 7. Structured narrative summary
  let summary = "";
  if (confidence === "low") {
    summary =
      "Job description snippet contains limited requirement details; score is conservatively bounded based only on available text.";
  } else if (finalScore >= 75) {
    summary = `Strong match: Demonstrates ${matchedSkills.length} core competencies directly relevant to this ${job.title} role.`;
  } else if (finalScore >= 50) {
    summary = `Solid overlap: ${matchedSkills.length} demonstrated skills with key competencies ready for civilian interview assessment.`;
  } else if (finalScore >= 25) {
    summary = `Developing alignment: Foundational competencies identified; additional civilian certifications or targeted training recommended.`;
  } else {
    summary = `Limited overlap identified between current profile skills and published requirements for this role.`;
  }

  return {
    score: finalScore,
    tier,
    summary,
    matched_skills: matchedSkills,
    needs_assessment_skills: needsAssessmentSkills,
    remaining_requirements: remainingReqs,
    requirements: evaluations,
    confidence,
    disclaimer: PROFILE_ALIGNMENT_DISCLAIMER,
  };
}

/**
 * Pure deterministic ranking function.
 * Ranks jobs according to score (Best Match) or date (Recently Updated).
 */
export function rankJobsByScore(
  jobs: JobListing[],
  sort: "match" | "recent" = "match"
): JobListing[] {
  const cloned = [...jobs];

  if (sort === "recent") {
    return cloned.sort((a, b) => {
      const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
      const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
      return dateB - dateA;
    });
  }

  // Default: "match" (Best Match first)
  return cloned.sort((a, b) => {
    const scoreA = a.match ? a.match.score : -1;
    const scoreB = b.match ? b.match.score : -1;

    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }

    // Tie-breaker: most recently updated
    const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
    const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
    return dateB - dateA;
  });
}
