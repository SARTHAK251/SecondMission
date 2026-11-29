/**
 * TypeScript types for SecondMission Career Transition Roadmap Engine
 */

export type RoadmapPriority = "High" | "Medium" | "Low";

export type TaskStatus = "Not Started" | "In Progress" | "Completed";

export type ResourceCategory =
  | "Online Course"
  | "Professional Certification"
  | "Practical Project"
  | "Industry Documentation"
  | "Guided Exercise";

export interface LearningResource {
  title: string;
  category: ResourceCategory;
  description: string;
}

export interface DevelopmentTask {
  id: string;
  skill_name: string;
  reason: string;
  priority: RoadmapPriority;
  recommended_action: string;
  learning_resources: LearningResource[];
  estimated_duration_weeks: number;
  status: TaskStatus;
  requirement_type?: "core_competency" | "required_skill";
  source_classification?: "not_yet_demonstrated" | "needs_assessment";
}

export interface RoadmapMilestone {
  milestone_number: number;
  title: string;
  target_timeline: string; // e.g. "Weeks 1–4"
  objective: string;
  tasks: DevelopmentTask[];
}

export interface CareerTransitionRoadmap {
  career_id: string;
  career_title: string;
  industry: string;
  total_tasks: number;
  estimated_total_weeks: number;
  milestones: RoadmapMilestone[];
  tasks: DevelopmentTask[];
  summary: string;
  is_advanced_pathway: boolean;
}
