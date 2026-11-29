import assert from "node:assert";
import { generateCareerRoadmap } from "./roadmapGenerator";
import { CAREER_CATALOG } from "@/data/careerCatalog";
import type { SkillGapAnalysisResult } from "@/types/analysis";
import type { CareerDefinition } from "@/types/career";

console.log("Starting SecondMission Career Transition Roadmap Engine tests...\n");

const opsManagerCareer = CAREER_CATALOG.find((c) => c.id === "operations-manager")!;
assert(opsManagerCareer, "Operations Manager must exist in catalogue");

// ============================================================================
// TEST 1: Multiple not-yet-demonstrated requirements
// ============================================================================
{
  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 4,
    demonstrated_count: 0,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 4,
    readiness_percentage: 0,
    summary: "0 of 4 requirements demonstrated.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Operational Planning",
        requirement_type: "core_competency",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated in profile.",
      },
      {
        id: "comp-1",
        requirement_name: "Process Optimization",
        requirement_type: "core_competency",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated in profile.",
      },
      {
        id: "skill-0",
        requirement_name: "Inventory & Asset Control",
        requirement_type: "required_skill",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated in profile.",
      },
      {
        id: "skill-1",
        requirement_name: "Continuous Improvement",
        requirement_type: "required_skill",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated in profile.",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  assert.strictEqual(roadmap.total_tasks, 4);
  assert.strictEqual(roadmap.tasks.length, 4);
  assert.strictEqual(roadmap.is_advanced_pathway, false);
  assert(roadmap.estimated_total_weeks > 0);
  assert(roadmap.milestones.length >= 1);

  // Check that all tasks have valid fields and resources
  for (const task of roadmap.tasks) {
    assert(task.id, "Task must have an ID");
    assert(task.skill_name, "Task must have a skill name");
    assert(task.recommended_action, "Task must have a recommended action");
    assert(task.learning_resources.length > 0, "Task must have learning resources");
    assert.strictEqual(task.status, "Not Started");
  }

  console.log("✓ Test 1 Passed: Multiple not-yet-demonstrated requirements produce structured roadmap.");
}

// ============================================================================
// TEST 2: Needs-assessment requirements included as secondary/validation tasks
// ============================================================================
{
  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 2,
    demonstrated_count: 0,
    needs_assessment_count: 2,
    not_yet_demonstrated_count: 0,
    readiness_percentage: 0,
    summary: "2 requirements require assessment.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Resource Allocation",
        requirement_type: "core_competency",
        classification: "needs_assessment",
        explanation: "Partial evidence identified.",
        related_skill: "Logistics Support",
        evidence_quote: "allocated tactical supplies",
      },
      {
        id: "skill-0",
        requirement_name: "Team Leadership",
        requirement_type: "required_skill",
        classification: "needs_assessment",
        explanation: "Related leadership demonstrated.",
        related_skill: "Infantry Squad Leader",
        evidence_quote: "led tactical platoon",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  assert.strictEqual(roadmap.total_tasks, 2);
  // Needs assessment should emphasize validation rather than learning from scratch
  const resourceTask = roadmap.tasks.find((t) => t.skill_name === "Resource Allocation");
  assert(resourceTask);
  assert(
    resourceTask.recommended_action.toLowerCase().includes("validation") ||
      resourceTask.recommended_action.toLowerCase().includes("validate"),
    "Action should reflect competency validation"
  );
  console.log("✓ Test 2 Passed: Needs-assessment requirements generate validation activities.");
}

// ============================================================================
// TEST 3: Demonstrated requirements are strictly excluded from roadmap
// ============================================================================
{
  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 3,
    demonstrated_count: 2,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 1,
    readiness_percentage: 67,
    summary: "2 demonstrated, 1 not yet demonstrated.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Operational Planning",
        requirement_type: "core_competency",
        classification: "demonstrated",
        explanation: "Demonstrated in profile.",
        related_skill: "Operational Planning",
        evidence_quote: "planned operations",
      },
      {
        id: "comp-1",
        requirement_name: "Team Leadership",
        requirement_type: "core_competency",
        classification: "demonstrated",
        explanation: "Demonstrated in profile.",
        related_skill: "Team Leadership",
        evidence_quote: "led platoon",
      },
      {
        id: "skill-0",
        requirement_name: "Process Optimization",
        requirement_type: "required_skill",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated.",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  assert.strictEqual(roadmap.total_tasks, 1);
  assert.strictEqual(roadmap.tasks[0].skill_name, "Process Optimization");

  // Demonstrated skills must NOT appear in tasks
  const hasDemonstrated = roadmap.tasks.some(
    (t) => t.skill_name === "Operational Planning" || t.skill_name === "Team Leadership"
  );
  assert.strictEqual(hasDemonstrated, false, "Demonstrated skills must be excluded from development tasks");

  console.log("✓ Test 3 Passed: Demonstrated requirements are excluded from development tasks.");
}

// ============================================================================
// TEST 4: Priority assignment logic (High, Medium, Low)
// ============================================================================
{
  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 4,
    demonstrated_count: 0,
    needs_assessment_count: 2,
    not_yet_demonstrated_count: 2,
    readiness_percentage: 0,
    summary: "Mixed requirements.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Operational Planning",
        requirement_type: "core_competency",
        classification: "not_yet_demonstrated", // High
        explanation: "Not demonstrated.",
      },
      {
        id: "comp-1",
        requirement_name: "Process Optimization",
        requirement_type: "core_competency",
        classification: "needs_assessment", // Medium
        explanation: "Partial evidence.",
      },
      {
        id: "skill-0",
        requirement_name: "Inventory Management",
        requirement_type: "required_skill",
        classification: "not_yet_demonstrated", // High (first required skill)
        explanation: "Not demonstrated.",
      },
      {
        id: "skill-1",
        requirement_name: "Secondary Skill",
        requirement_type: "required_skill",
        classification: "needs_assessment", // Low
        explanation: "Partial evidence.",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  const planningTask = roadmap.tasks.find((t) => t.skill_name === "Operational Planning")!;
  const optTask = roadmap.tasks.find((t) => t.skill_name === "Process Optimization")!;
  const secondaryTask = roadmap.tasks.find((t) => t.skill_name === "Secondary Skill")!;

  assert.strictEqual(planningTask.priority, "High");
  assert.strictEqual(optTask.priority, "Medium");
  assert.strictEqual(secondaryTask.priority, "Low");

  console.log("✓ Test 4 Passed: Priority assigned deterministically based on competency criticality.");
}

// ============================================================================
// TEST 5: Duplicate task prevention (deduplication)
// ============================================================================
{
  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 3,
    demonstrated_count: 0,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 3,
    readiness_percentage: 0,
    summary: "Duplicate skills in requirements.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Process Optimization",
        requirement_type: "core_competency",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated.",
      },
      {
        id: "skill-0",
        requirement_name: "process optimization", // identical normalized
        requirement_type: "required_skill",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated.",
      },
      {
        id: "skill-1",
        requirement_name: "Resource Allocation",
        requirement_type: "required_skill",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated.",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  // Duplicate "process optimization" must be deduplicated
  assert.strictEqual(roadmap.total_tasks, 2);
  const optMatches = roadmap.tasks.filter(
    (t) => t.skill_name.toLowerCase() === "process optimization"
  );
  assert.strictEqual(optMatches.length, 1);

  console.log("✓ Test 5 Passed: Duplicate skill requirements are deduplicated into single tasks.");
}

// ============================================================================
// TEST 6: Maximum 8 tasks limit
// ============================================================================
{
  const manyRequirements = Array.from({ length: 15 }, (_, i) => ({
    id: `req-${i}`,
    requirement_name: `Unique Competency ${i + 1}`,
    requirement_type: (i < 8 ? "core_competency" : "required_skill") as "core_competency" | "required_skill",
    classification: "not_yet_demonstrated" as const,
    explanation: "Not demonstrated.",
  }));

  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 15,
    demonstrated_count: 0,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 15,
    readiness_percentage: 0,
    summary: "15 requirements.",
    requirements: manyRequirements,
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  assert(roadmap.total_tasks <= 8, `Roadmap must be capped at 8 tasks, got: ${roadmap.total_tasks}`);
  assert.strictEqual(roadmap.tasks.length, 8);

  console.log("✓ Test 6 Passed: Roadmap is strictly bounded to a maximum of 8 development tasks.");
}

// ============================================================================
// TEST 7: Empty or insufficient analysis / zero requirements
// ============================================================================
{
  const emptyAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 0,
    demonstrated_count: 0,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 0,
    readiness_percentage: 0,
    summary: "No requirements.",
    requirements: [],
  };

  const roadmap = generateCareerRoadmap(emptyAnalysis, opsManagerCareer);

  // Should safely trigger advanced pathway
  assert.strictEqual(roadmap.is_advanced_pathway, true);
  assert(roadmap.total_tasks > 0);
  assert(roadmap.summary.length > 10);

  console.log("✓ Test 7 Passed: Empty/insufficient requirements handled safely without crashes.");
}

// ============================================================================
// TEST 8: Career-specific recommendations & resource category validity
// ============================================================================
{
  const itCareer = CAREER_CATALOG.find((c) => c.id === "it-systems-administrator")!;
  assert(itCareer);

  const itAnalysis: SkillGapAnalysisResult = {
    career_id: itCareer.id,
    career_title: itCareer.title,
    industry: itCareer.industry,
    total_requirements: 1,
    demonstrated_count: 0,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 1,
    readiness_percentage: 0,
    summary: "IT requirement.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Cloud Infrastructure",
        requirement_type: "core_competency",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated.",
      },
    ],
  };

  const itRoadmap = generateCareerRoadmap(itAnalysis, itCareer);
  const itTask = itRoadmap.tasks[0];

  assert(itTask.recommended_action.toLowerCase().includes("technical") || itTask.recommended_action.toLowerCase().includes("lab"));
  assert(itTask.learning_resources.some((r) => r.category === "Guided Exercise" || r.category === "Online Course"));

  // Check that NO fake URLs or credential claims exist
  for (const r of itTask.learning_resources) {
    assert(!r.description.includes("http://"), "Must not invent fake URLs");
    assert(!r.description.includes("https://"), "Must not invent fake URLs");
    assert(!r.description.includes("accredited by"), "Must not invent accreditation claims");
  }

  console.log("✓ Test 8 Passed: Domain-specific actions and resource categories valid with zero fake URLs.");
}

// ============================================================================
// TEST 9: All requirements demonstrated (Advanced professional pathway)
// ============================================================================
{
  const perfectAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 4,
    demonstrated_count: 4,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 0,
    readiness_percentage: 100,
    summary: "All 4 requirements demonstrated.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Operational Planning",
        requirement_type: "core_competency",
        classification: "demonstrated",
        explanation: "Demonstrated.",
      },
      {
        id: "comp-1",
        requirement_name: "Process Optimization",
        requirement_type: "core_competency",
        classification: "demonstrated",
        explanation: "Demonstrated.",
      },
      {
        id: "skill-0",
        requirement_name: "Team Leadership",
        requirement_type: "required_skill",
        classification: "demonstrated",
        explanation: "Demonstrated.",
      },
      {
        id: "skill-1",
        requirement_name: "Inventory Control",
        requirement_type: "required_skill",
        classification: "demonstrated",
        explanation: "Demonstrated.",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(perfectAnalysis, opsManagerCareer);

  assert.strictEqual(roadmap.is_advanced_pathway, true);
  assert(roadmap.summary.includes("All assessed requirements"));
  assert(
    roadmap.tasks.some(
      (t) => t.skill_name.includes("Leadership") || t.skill_name.includes("Executive")
    ),
    "Should suggest advanced professional growth rather than inventing fake skill gaps"
  );

  console.log("✓ Test 9 Passed: Perfect profile produces positive advanced executive transition pathway.");
}

// ============================================================================
// TEST 10: Timeline and milestone consistency
// ============================================================================
{
  const mockAnalysis: SkillGapAnalysisResult = {
    career_id: "operations-manager",
    career_title: "Operations Manager",
    industry: "Operations",
    total_requirements: 3,
    demonstrated_count: 0,
    needs_assessment_count: 1,
    not_yet_demonstrated_count: 2,
    readiness_percentage: 0,
    summary: "3 requirements.",
    requirements: [
      {
        id: "comp-0",
        requirement_name: "Core Planning",
        requirement_type: "core_competency",
        classification: "not_yet_demonstrated",
        explanation: "Not demonstrated.",
      },
      {
        id: "skill-0",
        requirement_name: "Functional Skill",
        requirement_type: "required_skill",
        classification: "needs_assessment",
        explanation: "Needs assessment.",
      },
      {
        id: "skill-1",
        requirement_name: "Supporting Skill",
        requirement_type: "required_skill",
        classification: "needs_assessment",
        explanation: "Needs assessment.",
      },
    ],
  };

  const roadmap = generateCareerRoadmap(mockAnalysis, opsManagerCareer);

  assert(roadmap.milestones.length >= 1);
  assert(roadmap.estimated_total_weeks > 0);

  // Verify milestone numbers and timeline labels
  for (let i = 0; i < roadmap.milestones.length; i++) {
    const m = roadmap.milestones[i];
    assert.strictEqual(m.milestone_number, i + 1);
    assert(m.target_timeline.includes("Weeks"), `Timeline must include 'Weeks': ${m.target_timeline}`);
    assert(m.tasks.length > 0, "Milestone must contain at least one task");
  }

  // Verify sum of milestone tasks equals total tasks
  const milestoneTasksCount = roadmap.milestones.reduce(
    (acc, m) => acc + m.tasks.length,
    0
  );
  assert.strictEqual(milestoneTasksCount, roadmap.total_tasks);

  console.log("✓ Test 10 Passed: Milestones, timelines, and task allocations are strictly consistent.");
}

console.log("\n=======================================================");
console.log("ALL 10 CAREER ROADMAP ENGINE TESTS PASSED SUCCESSFULLY!");
console.log("=======================================================");
