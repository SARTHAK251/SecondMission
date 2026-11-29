import type {
  CareerDefinition,
  CareerMatch,
  MatchTier,
  VeteranMatchingProfile,
} from "@/types/career";
import type { TranslationResponse } from "@/lib/validations/translation";
import { CAREER_CATALOG } from "@/data/careerCatalog";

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
 * Checks whether two phrases share significant conceptual or keyword overlap
 * without relying on naive single-character substrings.
 */
export function phrasesOverlap(phraseA: string, phraseB: string): boolean {
  const normA = normalize(phraseA);
  const normB = normalize(phraseB);

  if (!normA || !normB) return false;
  if (normA === normB) return true;

  // Exact phrase substring match if at least 4 characters
  if (normA.length >= 4 && normB.includes(normA)) return true;
  if (normB.length >= 4 && normA.includes(normB)) return true;

  // Token-level intersection (ignoring short connective words)
  const tokensA = normA.split(" ").filter((w) => w.length >= 4);
  const tokensB = new Set(normB.split(" ").filter((w) => w.length >= 4));

  let sharedCount = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) {
      sharedCount++;
    }
  }

  const tokensBArray = normB.split(" ").filter((w) => w.length >= 4);

  return (
    sharedCount >= 2 ||
    ((tokensA.length === 1 || tokensBArray.length === 1) &&
      sharedCount === 1 &&
      (normA.length >= 5 || normB.length >= 5))
  );
}

/**
 * Maps standard education text to numerical rank (1 to 6).
 */
export function getEducationRank(qualification: string): number {
  const normalized = normalize(qualification);

  if (normalized.includes("doctoral") || normalized.includes("phd")) return 6;
  if (normalized.includes("master")) return 5;
  if (normalized.includes("bachelor")) return 4;
  if (normalized.includes("high school")) return 1;
  if (normalized.includes("associate") || normalized.includes("diploma")) return 3;
  if (normalized.includes("academy") || normalized.includes("specialized")) return 2;
  return 1; // Default baseline
}

/**
 * Synonym mapping to harmonize legacy onboarding industry choices
 * with the 8 canonical catalogue industries without breaking saved profiles.
 */
export const INDUSTRY_SYNONYM_MAP: Record<string, string[]> = {
  "operations": [
    "operations",
    "operations management",
    "advanced manufacturing",
    "manufacturing",
  ],
  "logistics and supply chain": [
    "logistics and supply chain",
    "logistics & supply chain",
    "logistics",
    "supply chain",
    "transportation",
  ],
  "information technology": [
    "information technology",
    "technology & software",
    "technology and software",
    "tech",
    "it",
    "cybersecurity",
    "software",
  ],
  "corporate security and risk": [
    "corporate security and risk",
    "corporate security & risk",
    "defense & aerospace",
    "security & defense",
    "security",
    "risk management",
  ],
  "project management": [
    "project management",
    "program management",
    "pmo",
    "consulting & professional services",
  ],
  "administration and facilities": [
    "administration and facilities",
    "administration & facilities",
    "facilities & maintenance",
    "facilities",
    "administration",
  ],
  "training and human resources": [
    "training and human resources",
    "training & human resources",
    "human resources",
    "hr",
    "corporate training",
  ],
  "business management": [
    "business management",
    "general management",
    "business operations",
  ],
};

/**
 * Synonym mapping for legacy onboarding role choices to canonical catalog career IDs.
 */
export const ROLE_SYNONYM_MAP: Record<string, string[]> = {
  "operations-manager": [
    "operations manager",
    "general operations manager",
  ],
  "operations-supervisor": [
    "operations supervisor",
    "shift supervisor",
    "operations coordinator",
  ],
  "logistics-supply-chain-coordinator": [
    "logistics & supply chain coordinator",
    "logistics & supply chain analyst",
    "logistics coordinator",
    "supply chain analyst",
    "supply chain coordinator",
    "logistics analyst",
  ],
  "warehouse-distribution-manager": [
    "warehouse & distribution hub manager",
    "warehouse manager",
    "distribution manager",
  ],
  "project-manager-pmo": [
    "project / program manager",
    "project manager",
    "program manager",
    "pmo lead",
  ],
  "project-coordinator-associate": [
    "project coordinator & delivery associate",
    "project coordinator",
  ],
  "corporate-security-manager": [
    "corporate security & asset protection manager",
    "security manager",
    "corporate security manager",
    "risk management specialist",
  ],
  "risk-compliance-analyst": [
    "enterprise risk & compliance analyst",
    "risk management specialist",
    "risk analyst",
    "compliance analyst",
  ],
  "it-systems-administrator": [
    "it support & systems administrator",
    "systems / network engineer",
    "systems administrator",
    "it administrator",
    "systems engineer",
  ],
  "cybersecurity-operations-analyst": [
    "cybersecurity operations analyst",
    "cybersecurity analyst",
    "information security analyst",
  ],
  "network-operations-specialist": [
    "network operations center (noc) specialist",
    "systems / network engineer",
    "noc specialist",
    "network engineer",
  ],
  "facilities-infrastructure-manager": [
    "facilities & campus operations manager",
    "facilities & maintenance lead",
    "facilities manager",
    "maintenance lead",
  ],
  "maintenance-utilities-supervisor": [
    "equipment maintenance & utilities supervisor",
    "facilities & maintenance lead",
    "maintenance supervisor",
  ],
  "corporate-training-specialist": [
    "corporate trainer & instructional specialist",
    "team & training coordinator",
    "training coordinator",
    "corporate trainer",
  ],
  "leadership-development-lead": [
    "leadership & team development lead",
    "team & training coordinator",
    "leadership coach",
  ],
  "general-operations-manager": [
    "general business operations lead",
    "data / business analyst",
    "business operations lead",
  ],
};

/**
 * Deterministically evaluates and ranks civilian career matches for a veteran
 * based on demonstrated skills, preferences, education, certifications, and experience.
 * Produces an Alignment Score (0-100) reflecting profile-to-career alignment.
 */
export function matchCareers(
  translation: TranslationResponse | null,
  profile: VeteranMatchingProfile,
  catalog: CareerDefinition[] = CAREER_CATALOG
): CareerMatch[] {
  // If translation is missing or insufficient, return empty matches
  if (!translation || translation.status !== "sufficient") {
    return [];
  }

  const veteranSkills = translation.skills || [];
  const veteranEducationRank = getEducationRank(profile.highest_qualification || "");
  const veteranCertifications = profile.certifications || [];
  const veteranPreferredRoles = profile.preferred_roles || [];
  const veteranPreferredIndustries = profile.preferred_industries || [];

  const results: CareerMatch[] = [];

  for (const career of catalog) {
    const reasons: string[] = [];
    const matchedSkills: string[] = [];
    const bridgeSkills: string[] = [];
    const matchedCertifications: string[] = [];

    // ==========================================
    // PILLAR A: Skill & Competency Overlap (Max 40 pts)
    // ==========================================
    const totalCompetencies = Math.max(career.core_competencies.length, 1);

    // 1. Each core competency is evaluated independently against veteran skills
    for (const competency of career.core_competencies) {
      const isMatched = veteranSkills.some((vs) =>
        phrasesOverlap(vs.civilian_skill, competency)
      );

      if (isMatched) {
        matchedSkills.push(competency);
      } else {
        bridgeSkills.push(competency);
      }
    }

    // Direct competency proportion (up to 24 pts)
    const competencyScore = (matchedSkills.length / totalCompetencies) * 24;

    // 2. Required-skill overlap is calculated separately and only once per career (up to 8 pts)
    const matchedRequiredSkills: string[] = [];
    const totalRequiredSkills = Math.max(career.required_skills.length, 1);

    for (const reqSkill of career.required_skills) {
      const isReqMatched = veteranSkills.some((vs) =>
        phrasesOverlap(vs.civilian_skill, reqSkill)
      );
      if (isReqMatched) {
        matchedRequiredSkills.push(reqSkill);
      }
    }

    const requiredSkillScore =
      (matchedRequiredSkills.length / totalRequiredSkills) * 8;

    // 3. Category / Domain alignment bonus (up to 8 pts)
    const categoryOverlap = career.matched_categories.some(
      (cat) =>
        phrasesOverlap(profile.service_category || "", cat) ||
        veteranSkills.some((vs) => phrasesOverlap(vs.category, cat))
    );

    const categoryScore = categoryOverlap ? 8 : 0;

    const pillarAScore = Math.min(
      40,
      Math.round(competencyScore + requiredSkillScore + categoryScore)
    );

    // ==========================================
    // MINIMUM DEMONSTRATED-SKILL EVIDENCE REQUIREMENT
    // ==========================================
    // A career recommendation requires demonstrated transferable skill evidence.
    // Preferences, education, and experience bonuses cannot independently qualify an unsupported career.
    const hasDemonstratedSkillEvidence =
      matchedSkills.length >= 1 || matchedRequiredSkills.length >= 2;

    if (!hasDemonstratedSkillEvidence) {
      continue;
    }

    // Combined demonstrated skills (matched competencies + unique matched required skills)
    const demonstratedSkills = [
      ...matchedSkills,
      ...matchedRequiredSkills.filter(
        (rs) => !matchedSkills.some((ms) => phrasesOverlap(ms, rs))
      ),
    ];

    // Skill evidence explanation (strictly reflects actual evidence, never described as "verified")
    if (matchedSkills.length > 0) {
      const displaySkills = matchedSkills.slice(0, 2).join(" & ");
      reasons.push(
        `Demonstrates operational competencies in ${displaySkills}.`
      );
    } else if (matchedRequiredSkills.length > 0) {
      const displayReq = matchedRequiredSkills.slice(0, 2).join(" & ");
      reasons.push(
        `Demonstrates transferable foundation skills in ${displayReq}.`
      );
    }

    // ==========================================
    // PILLAR B: Career Preferences (Max 25 pts)
    // ==========================================
    let pillarBScore = 0;

    // Preferred Role match (up to 15 pts)
    let matchedRoleName = "";
    const careerSynonyms = (ROLE_SYNONYM_MAP[career.id] || []).map(normalize);
    const normCareerTitle = normalize(career.title);

    const roleExact = veteranPreferredRoles.some((pr) => {
      const normPr = normalize(pr);
      if (normPr === normCareerTitle || careerSynonyms.includes(normPr)) {
        matchedRoleName = pr;
        return true;
      }
      return false;
    });

    const rolePartial =
      !roleExact &&
      veteranPreferredRoles.some((pr) => {
        if (phrasesOverlap(pr, career.title)) {
          matchedRoleName = pr;
          return true;
        }
        const synonyms = ROLE_SYNONYM_MAP[career.id] || [];
        if (synonyms.some((s) => phrasesOverlap(pr, s))) {
          matchedRoleName = pr;
          return true;
        }
        return false;
      });

    if (roleExact) {
      pillarBScore += 15;
      reasons.push(`Directly matches your stated target role (${matchedRoleName}).`);
    } else if (rolePartial) {
      pillarBScore += 10;
      reasons.push(`Aligns closely with your target role area (${matchedRoleName}).`);
    }

    // Preferred Industry match (up to 10 pts)
    const normCareerIndustry = normalize(career.industry);
    const industrySynonyms = (INDUSTRY_SYNONYM_MAP[normCareerIndustry] || []).map(normalize);

    const industryMatched = veteranPreferredIndustries.some((pi) => {
      const normPi = normalize(pi);
      if (normPi === normCareerIndustry || industrySynonyms.includes(normPi)) {
        return true;
      }
      if (phrasesOverlap(pi, career.industry)) {
        return true;
      }
      const rawSynonyms = INDUSTRY_SYNONYM_MAP[normCareerIndustry] || [];
      return rawSynonyms.some((s) => phrasesOverlap(pi, s));
    });

    if (industryMatched) {
      pillarBScore += 10;
      reasons.push(`Operates within your preferred industry (${career.industry}).`);
    }

    pillarBScore = Math.min(25, pillarBScore);

    // ==========================================
    // PILLAR C: Education & Certifications (Max 20 pts)
    // ==========================================
    let pillarCScore = 0;

    // Certification matching (up to 12 pts, 6 pts per matched cert)
    for (const cert of career.preferred_certifications) {
      const isCertHeld = veteranCertifications.some((vc) => phrasesOverlap(vc, cert));
      if (isCertHeld) {
        matchedCertifications.push(cert);
      }
    }

    const certPoints = Math.min(12, matchedCertifications.length * 6);
    pillarCScore += certPoints;

    if (matchedCertifications.length > 0) {
      reasons.push(
        `Your ${matchedCertifications[0]} credential fulfills preferred corporate criteria.`
      );
    }

    // Education baseline match (up to 8 pts)
    if (veteranEducationRank >= career.min_education_rank) {
      pillarCScore += 8;
      reasons.push(
        "Documented education level satisfies prerequisites for corporate civilian entry."
      );
    } else if (veteranEducationRank === career.min_education_rank - 1) {
      pillarCScore += 4;
    }

    pillarCScore = Math.min(20, pillarCScore);

    // ==========================================
    // PILLAR D: Experience Alignment (Max 15 pts)
    // ==========================================
    let pillarDScore = 0;
    const yos = Number(profile.years_of_service) || 0;

    switch (career.seniority_level) {
      case "Entry":
        pillarDScore = 15;
        break;
      case "Mid":
        if (yos >= 3) pillarDScore = 15;
        else if (yos >= 1) pillarDScore = 10;
        else pillarDScore = 5;
        break;
      case "Senior":
        if (yos >= 8) pillarDScore = 15;
        else if (yos >= 5) pillarDScore = 10;
        else if (yos >= 3) pillarDScore = 6;
        else pillarDScore = 2;
        break;
      case "Executive":
        if (yos >= 12) pillarDScore = 15;
        else if (yos >= 8) pillarDScore = 10;
        else pillarDScore = 3;
        break;
    }

    pillarDScore = Math.min(15, pillarDScore);

    if (pillarDScore >= 10 && reasons.length < 4) {
      reasons.push(
        `${yos} years of military service provide the team discipline appropriate for this ${career.seniority_level.toLowerCase()}-level position.`
      );
    }

    // ==========================================
    // TOTAL SCORE & TIERING
    // ==========================================
    const totalScore = Math.min(
      100,
      Math.max(0, pillarAScore + pillarBScore + pillarCScore + pillarDScore)
    );

    // Only consider roles scoring 60 or above
    if (totalScore >= 60) {
      let matchTier: MatchTier = "Growth Target";
      if (totalScore >= 90) {
        matchTier = "Direct Match";
      } else if (totalScore >= 75) {
        matchTier = "Strong Pathway";
      }

      results.push({
        career,
        match_score: totalScore,
        match_tier: matchTier,
        matched_skills: demonstratedSkills,
        matched_certifications: matchedCertifications,
        bridge_skills: bridgeSkills.slice(0, 3), // Top 3 priority bridge competencies
        reasons: reasons.slice(0, 4), // Concise, high-value reasons
      });
    }
  }

  // Sort descending by alignment score and return top 5
  return results.sort((a, b) => b.match_score - a.match_score).slice(0, 5);
}
