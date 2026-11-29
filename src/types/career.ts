/**
 * TypeScript types for SecondMission Career Catalog and Deterministic Matching Engine
 */

export type SeniorityLevel = "Entry" | "Mid" | "Senior" | "Executive";

export type MatchTier = "Direct Match" | "Strong Pathway" | "Growth Target";

export interface CareerDefinition {
  id: string;
  title: string;
  industry: string;
  seniority_level: SeniorityLevel;
  min_education_rank: number; // 1: High School, 2: Academy, 3: Associate, 4: Bachelor, 5: Master, 6: Doctorate
  core_competencies: string[];
  matched_categories: string[];
  preferred_certifications: string[];
  summary: string;
  required_skills: string[];
}

export interface CareerMatch {
  career: CareerDefinition;
  match_score: number; // 0 to 100 alignment score (profile-to-career alignment, not employment probability)
  match_tier: MatchTier;
  matched_skills: string[];
  matched_certifications: string[];
  bridge_skills: string[];
  reasons: string[];
}

export interface VeteranMatchingProfile {
  years_of_service: number;
  service_category: string;
  highest_qualification: string;
  certifications: string[];
  preferred_industries: string[];
  preferred_roles: string[];
  responsibilities?: string;
}
