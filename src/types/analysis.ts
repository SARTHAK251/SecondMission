/**
 * TypeScript types for SecondMission Skill Gap Analysis Engine
 */

export type SkillClassification =
  | "demonstrated"
  | "needs_assessment"
  | "not_yet_demonstrated";

export type RequirementType = "core_competency" | "required_skill";

export interface CareerSkillRequirement {
  id: string;
  requirement_name: string;
  requirement_type: RequirementType;
  classification: SkillClassification;
  explanation: string;
  related_skill?: string;
  evidence_quote?: string;
}

export interface SkillGapAnalysisResult {
  career_id: string;
  career_title: string;
  industry: string;
  total_requirements: number;
  demonstrated_count: number;
  needs_assessment_count: number;
  not_yet_demonstrated_count: number;
  readiness_percentage: number; // 0 to 100 percentage based on demonstrated requirements
  requirements: CareerSkillRequirement[];
  summary: string;
}
