import type { CareerDefinition } from "@/types/career";
import type { SkillGapAnalysisResult, CareerSkillRequirement } from "@/types/analysis";
import type {
  CareerTransitionRoadmap,
  DevelopmentTask,
  LearningResource,
  RoadmapMilestone,
  RoadmapPriority,
} from "@/types/roadmap";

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
 * Determines task priority deterministically based on requirement type
 * and source classification.
 */
function determinePriority(
  req: CareerSkillRequirement,
  indexInType: number
): RoadmapPriority {
  // Core competencies not yet demonstrated are critical pillars -> High
  if (req.requirement_type === "core_competency") {
    if (req.classification === "not_yet_demonstrated") {
      return "High";
    }
    // Core competencies with partial evidence -> Medium
    return "Medium";
  }

  // Required skills
  if (req.classification === "not_yet_demonstrated") {
    // First two required skills are essential -> High, remaining -> Medium
    return indexInType < 2 ? "High" : "Medium";
  }

  // Required skills with partial evidence needing validation -> Low
  return "Low";
}

/**
 * Estimates duration in weeks based on priority and classification.
 */
function estimateDurationWeeks(priority: RoadmapPriority, classification: string): number {
  if (priority === "High") {
    return classification === "not_yet_demonstrated" ? 4 : 3;
  }
  if (priority === "Medium") {
    return classification === "not_yet_demonstrated" ? 3 : 2;
  }
  return 2;
}

/**
 * Generates practical, domain-relevant learning actions and resources.
 */
function generateResourcesAndAction(
  skillName: string,
  industry: string,
  classification: string
): { action: string; resources: LearningResource[] } {
  const normIndustry = normalize(industry);
  const isValidation = classification === "needs_assessment";

  let action = "";
  const resources: LearningResource[] = [];

  if (isValidation) {
    action = `Review civilian industry terminology for ${skillName}, compile examples from your military responsibilities, and validate competency depth against standard benchmarks.`;
    resources.push(
      {
        title: `${skillName} Competency Validation Guide`,
        category: "Industry Documentation",
        description: `Review industry-standard competency descriptions and alignment guidelines for ${skillName}.`,
      },
      {
        title: "Applied Evidence Portfolio",
        category: "Practical Project",
        description: `Draft a concise portfolio narrative detailing your contextual experience with ${skillName}.`,
      }
    );
    return { action, resources };
  }

  // Action and resources for "not_yet_demonstrated"
  if (normIndustry.includes("tech") || normIndustry.includes("information") || normIndustry.includes("cyber")) {
    action = `Complete hands-on technical coursework and lab exercises in ${skillName}, focusing on civilian infrastructure standards and modern implementation frameworks.`;
    resources.push(
      {
        title: `${skillName} Technical Sandbox & Labs`,
        category: "Guided Exercise",
        description: `Hands-on modular exercises and practical lab environments applying ${skillName}.`,
      },
      {
        title: `Civilian ${skillName} Fundamentals`,
        category: "Online Course",
        description: `Structured modular curriculum covering industry architecture and modern practices.`,
      },
      {
        title: `Industry Implementation Benchmarks`,
        category: "Industry Documentation",
        description: `Authoritative civilian architecture standards and technical implementation references.`,
      }
    );
  } else if (normIndustry.includes("logistics") || normIndustry.includes("supply") || normIndustry.includes("operations")) {
    action = `Study civilian operational methodologies for ${skillName}, analyze enterprise workflows, and conduct a practical process mapping audit.`;
    resources.push(
      {
        title: `Standard Frameworks in ${skillName}`,
        category: "Industry Documentation",
        description: `Standard operating procedures, quality guidelines, and civilian operational frameworks.`,
      },
      {
        title: `${skillName} Workflow Optimization Exercise`,
        category: "Practical Project",
        description: `End-to-end practical project mapping out workflows, resource allocation, and KPIs.`,
      },
      {
        title: `Professional Certification Preparation`,
        category: "Professional Certification",
        description: `Syllabus review and study preparation for standard certifications recognizing ${skillName}.`,
      }
    );
  } else if (normIndustry.includes("security") || normIndustry.includes("risk")) {
    action = `Align tactical physical security principles with civilian corporate risk methodologies for ${skillName}, studying compliance frameworks and crisis response protocols.`;
    resources.push(
      {
        title: `Corporate Risk & Compliance Guidelines`,
        category: "Industry Documentation",
        description: `Regulatory frameworks and civilian enterprise security compliance standards.`,
      },
      {
        title: `Incident Response Simulation`,
        category: "Guided Exercise",
        description: `Tabletop crisis management and enterprise risk evaluation scenarios.`,
      },
      {
        title: `Corporate Security Standards`,
        category: "Professional Certification",
        description: `Study materials aligned with recognized corporate security management standards.`,
      }
    );
  } else {
    action = `Undertake targeted civilian skill development in ${skillName}, studying standard frameworks and completing applied case exercises.`;
    resources.push(
      {
        title: `${skillName} Applied Concepts Course`,
        category: "Online Course",
        description: `Comprehensive modular learning covering fundamental principles and corporate application.`,
      },
      {
        title: `Practical Application Case Study`,
        category: "Practical Project",
        description: `Real-world case project demonstrating application of ${skillName} in an enterprise setting.`,
      },
      {
        title: `Industry Documentation & Standards`,
        category: "Industry Documentation",
        description: `Authoritative civilian reference materials and professional standards.`,
      }
    );
  }

  return { action, resources };
}

/**
 * Organizes tasks into a coherent sequence of learning milestones.
 */
function organizeMilestones(tasks: DevelopmentTask[], careerTitle: string): RoadmapMilestone[] {
  if (tasks.length === 0) return [];

  const highTasks = tasks.filter((t) => t.priority === "High");
  const mediumTasks = tasks.filter((t) => t.priority === "Medium");
  const lowTasks = tasks.filter((t) => t.priority === "Low");

  const milestones: RoadmapMilestone[] = [];
  let currentWeek = 1;

  // Milestone 1: Core Foundation & High Priority Competencies
  if (highTasks.length > 0) {
    const duration = Math.max(...highTasks.map((t) => t.estimated_duration_weeks), 4);
    const endWeek = currentWeek + duration - 1;
    milestones.push({
      milestone_number: 1,
      title: "Core Foundation & Essential Competencies",
      target_timeline: `Weeks ${currentWeek}–${endWeek}`,
      objective: `Master fundamental core competencies essential for ${careerTitle}.`,
      tasks: highTasks,
    });
    currentWeek = endWeek + 1;
  }

  // Milestone 2: Functional Skills & Competency Deepening
  if (mediumTasks.length > 0) {
    const duration = Math.max(...mediumTasks.map((t) => t.estimated_duration_weeks), 3);
    const endWeek = currentWeek + duration - 1;
    milestones.push({
      milestone_number: milestones.length + 1,
      title: "Functional Skill Application & Evidence Deepening",
      target_timeline: `Weeks ${currentWeek}–${endWeek}`,
      objective: `Develop practical application and validate functional capabilities required in the role.`,
      tasks: mediumTasks,
    });
    currentWeek = endWeek + 1;
  }

  // Milestone 3: Supporting Capabilities & Synthesis
  if (lowTasks.length > 0) {
    const duration = Math.max(...lowTasks.map((t) => t.estimated_duration_weeks), 2);
    const endWeek = currentWeek + duration - 1;
    milestones.push({
      milestone_number: milestones.length + 1,
      title: "Specialized Alignment & Final Transition Readiness",
      target_timeline: `Weeks ${currentWeek}–${endWeek}`,
      objective: `Complete supporting skill alignments and prepare a comprehensive transition portfolio.`,
      tasks: lowTasks,
    });
  }

  return milestones;
}

/**
 * Pure deterministic Career Transition Roadmap Generator.
 * Converts a SkillGapAnalysisResult into an actionable, phased development roadmap.
 *
 * @param analysis Validated SkillGapAnalysisResult
 * @param career Target CareerDefinition
 * @returns Personalized CareerTransitionRoadmap
 */
export function generateCareerRoadmap(
  analysis: SkillGapAnalysisResult,
  career: CareerDefinition
): CareerTransitionRoadmap {
  if (!career || !career.id) {
    throw new Error("Invalid or missing CareerDefinition provided to generateCareerRoadmap.");
  }

  const careerId = career.id;
  const careerTitle = career.title || "Target Career";
  const industry = career.industry || "General";

  const requirements = analysis?.requirements || [];

  // 1. Filter: exclude demonstrated requirements (never assign gap tasks for demonstrated skills)
  const candidateReqs = requirements.filter(
    (req) => req.classification === "not_yet_demonstrated" || req.classification === "needs_assessment"
  );

  // 2. If all requirements are demonstrated (or no actionable requirements)
  if (candidateReqs.length === 0) {
    const advancedTasks: DevelopmentTask[] = [
      {
        id: "adv-1",
        skill_name: "Strategic Industry Leadership",
        reason: `All core competencies and required skills for ${careerTitle} are demonstrated in your profile. Advanced leadership development will accelerate senior executive positioning.`,
        priority: "High",
        recommended_action: `Engage with executive civilian mentorship networks and participate in strategic industry leadership roundtables.`,
        learning_resources: [
          {
            title: "Executive Transition Mentorship",
            category: "Practical Project",
            description: "Direct strategic engagement with veteran executives in the civilian industry.",
          },
          {
            title: "Advanced Strategic Leadership Standards",
            category: "Industry Documentation",
            description: "Executive-level frameworks on organizational governance and cross-functional enterprise strategy.",
          },
        ],
        estimated_duration_weeks: 4,
        status: "Not Started",
      },
      {
        id: "adv-2",
        skill_name: "Executive Network Integration",
        reason: `With full competency alignment established, direct professional networking and industry thought leadership represent your optimal transition pathway.`,
        priority: "Medium",
        recommended_action: `Build strategic industry connections through targeted professional associations and industry panels.`,
        learning_resources: [
          {
            title: "Professional Association Engagement",
            category: "Industry Documentation",
            description: "Guidelines and directory for key industry associations and executive forums.",
          },
        ],
        estimated_duration_weeks: 4,
        status: "Not Started",
      },
    ];

    const advancedMilestones: RoadmapMilestone[] = [
      {
        milestone_number: 1,
        title: "Executive Transition & Strategic Positioning",
        target_timeline: "Weeks 1–4",
        objective: `Leverage full competency demonstration to establish senior executive industry presence.`,
        tasks: [advancedTasks[0]],
      },
      {
        milestone_number: 2,
        title: "Industry Thought Leadership & Network Expansion",
        target_timeline: "Weeks 5–8",
        objective: `Integrate with professional bodies and senior industry peer networks.`,
        tasks: [advancedTasks[1]],
      },
    ];

    return {
      career_id: careerId,
      career_title: careerTitle,
      industry,
      total_tasks: 2,
      estimated_total_weeks: 8,
      milestones: advancedMilestones,
      tasks: advancedTasks,
      summary: `Outstanding profile alignment! All assessed requirements for ${careerTitle} are demonstrated in your profile. Your roadmap focuses on strategic leadership acceleration and executive network integration.`,
      is_advanced_pathway: true,
    };
  }

  // 3. Deduplicate requirements by normalized skill name (prevent duplicate tasks)
  const seenSkillNames = new Set<string>();
  const deduplicatedReqs: CareerSkillRequirement[] = [];

  for (const req of candidateReqs) {
    const norm = normalize(req.requirement_name);
    if (!seenSkillNames.has(norm)) {
      seenSkillNames.add(norm);
      deduplicatedReqs.push(req);
    }
  }

  // 4. Build Development Tasks with deterministic priority assignment
  let coreCompCount = 0;
  let reqSkillCount = 0;

  const rawTasks: DevelopmentTask[] = deduplicatedReqs.map((req, idx) => {
    const indexInType =
      req.requirement_type === "core_competency" ? coreCompCount++ : reqSkillCount++;

    const priority = determinePriority(req, indexInType);
    const durationWeeks = estimateDurationWeeks(priority, req.classification);
    const { action, resources } = generateResourcesAndAction(
      req.requirement_name,
      industry,
      req.classification
    );

    const reason =
      req.classification === "not_yet_demonstrated"
        ? `Important requirement for ${careerTitle} that has not yet been demonstrated in your current profile.`
        : `Related background identified in your profile; structured validation is recommended to confirm full civilian depth.`;

    return {
      id: `task-${idx + 1}`,
      skill_name: req.requirement_name,
      reason,
      priority,
      recommended_action: action,
      learning_resources: resources,
      estimated_duration_weeks: durationWeeks,
      status: "Not Started",
      requirement_type: req.requirement_type,
      source_classification: req.classification as "not_yet_demonstrated" | "needs_assessment",
    };
  });

  // 5. Sort tasks by priority: High -> Medium -> Low
  const priorityOrder: Record<RoadmapPriority, number> = {
    High: 1,
    Medium: 2,
    Low: 3,
  };

  rawTasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  // 6. Limit roadmap to a maximum of 8 development tasks
  const finalTasks = rawTasks.slice(0, 8);

  // 7. Organize into milestones and compute realistic timelines
  const milestones = organizeMilestones(finalTasks, careerTitle);

  // Compute total timeline in weeks from milestones
  let estimatedTotalWeeks = 0;
  for (const m of milestones) {
    const maxWeeksInMilestone = Math.max(
      ...m.tasks.map((t) => t.estimated_duration_weeks),
      2
    );
    estimatedTotalWeeks += maxWeeksInMilestone;
  }

  const highCount = finalTasks.filter((t) => t.priority === "High").length;
  const mediumCount = finalTasks.filter((t) => t.priority === "Medium").length;
  const lowCount = finalTasks.filter((t) => t.priority === "Low").length;

  const summary = `Actionable transition roadmap for ${careerTitle} featuring ${finalTasks.length} focused development ${
    finalTasks.length === 1 ? "task" : "tasks"
  } across ${milestones.length} ${
    milestones.length === 1 ? "milestone" : "milestones"
  } (${highCount} High, ${mediumCount} Medium, ${lowCount} Low priority). Estimated completion in approximately ${estimatedTotalWeeks} weeks.`;

  return {
    career_id: careerId,
    career_title: careerTitle,
    industry,
    total_tasks: finalTasks.length,
    estimated_total_weeks: estimatedTotalWeeks,
    milestones,
    tasks: finalTasks,
    summary,
    is_advanced_pathway: false,
  };
}
