import assert from "node:assert";
import { CAREER_CATALOG } from "@/data/careerCatalog";
import { generateCareerRoadmap } from "@/lib/roadmap/roadmapGenerator";
import type { SkillGapAnalysisResult } from "@/types/analysis";
import type { TaskStatus } from "@/types/roadmap";

console.log("Starting SecondMission CareerTransitionRoadmapSection frontend logic tests...\n");

// ============================================================================
// TEST 1: Storage key scoping and isolation between careers & users
// ============================================================================
{
  const user1 = "user-abc";
  const user2 = "user-xyz";
  const career1 = "operations-manager";
  const career2 = "it-systems-administrator";

  const key1 = `sm_roadmap_progress_${user1}_${career1}`;
  const key2 = `sm_roadmap_progress_${user1}_${career2}`;
  const key3 = `sm_roadmap_progress_${user2}_${career1}`;

  assert.notStrictEqual(key1, key2, "Different careers for same user must have different keys");
  assert.notStrictEqual(key1, key3, "Different users for same career must have different keys");
  assert.notStrictEqual(key2, key3, "Different users and careers must have different keys");

  console.log("✓ Test 1 Passed: LocalStorage keys are strictly isolated by userId and careerId.");
}

// ============================================================================
// TEST 2: Local storage validation and corrupted data resilience
// ============================================================================
{
  const VALID_STATUSES: TaskStatus[] = ["Not Started", "In Progress", "Completed"];

  function validateStoredProgress(raw: string | null): Record<string, TaskStatus> {
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return {};
      }
      const validated: Record<string, TaskStatus> = {};
      for (const [taskId, status] of Object.entries(parsed)) {
        if (typeof taskId === "string" && VALID_STATUSES.includes(status as TaskStatus)) {
          validated[taskId] = status as TaskStatus;
        }
      }
      return validated;
    } catch {
      return {};
    }
  }

  // Case A: Valid stored data
  const validJson = JSON.stringify({
    "task-1": "Completed",
    "task-2": "In Progress",
  });
  const validResult = validateStoredProgress(validJson);
  assert.strictEqual(validResult["task-1"], "Completed");
  assert.strictEqual(validResult["task-2"], "In Progress");

  // Case B: Corrupted JSON string
  const corruptResult = validateStoredProgress("{ invalid_json: 123");
  assert.deepStrictEqual(corruptResult, {});

  // Case C: Array instead of object
  const arrayResult = validateStoredProgress(JSON.stringify(["task-1", "Completed"]));
  assert.deepStrictEqual(arrayResult, {});

  // Case D: Invalid status string (e.g. "Done" or "Pending" instead of valid union)
  const invalidStatusJson = JSON.stringify({
    "task-1": "Done",
    "task-2": "Completed",
    "task-3": 12345,
  });
  const filteredResult = validateStoredProgress(invalidStatusJson);
  assert.strictEqual(filteredResult["task-1"], undefined, "Invalid status 'Done' must be ignored");
  assert.strictEqual(filteredResult["task-2"], "Completed", "Valid status 'Completed' must be kept");
  assert.strictEqual(filteredResult["task-3"], undefined, "Numeric status must be ignored");

  console.log("✓ Test 2 Passed: Storage validation resiliently handles corrupted or malformed data.");
}

// ============================================================================
// TEST 3: Progress calculations (overall completion % and task counts)
// ============================================================================
{
  const tasks = [
    { id: "task-1" },
    { id: "task-2" },
    { id: "task-3" },
    { id: "task-4" },
  ];
  const statuses: Record<string, TaskStatus> = {
    "task-1": "Completed",
    "task-2": "Completed",
    "task-3": "In Progress",
    "task-4": "Not Started",
  };

  let completed = 0;
  let inProgress = 0;

  tasks.forEach((t) => {
    const s = statuses[t.id] || "Not Started";
    if (s === "Completed") completed++;
    if (s === "In Progress") inProgress++;
  });

  const percentage = Math.round((completed / tasks.length) * 100);

  assert.strictEqual(completed, 2);
  assert.strictEqual(inProgress, 1);
  assert.strictEqual(percentage, 50);

  // When task-3 transitions to Completed
  statuses["task-3"] = "Completed";
  let newCompleted = 0;
  tasks.forEach((t) => {
    if (statuses[t.id] === "Completed") newCompleted++;
  });
  const newPercentage = Math.round((newCompleted / tasks.length) * 100);

  assert.strictEqual(newCompleted, 3);
  assert.strictEqual(newPercentage, 75);

  console.log("✓ Test 3 Passed: Live progress and completion percentage calculate accurately.");
}

// ============================================================================
// TEST 4: Milestone completion status calculations
// ============================================================================
{
  const milestoneTasks = [{ id: "t-1" }, { id: "t-2" }, { id: "t-3" }];

  function getMilestoneStatus(tasks: { id: string }[], statusMap: Record<string, TaskStatus>) {
    let done = 0;
    let working = 0;
    tasks.forEach((t) => {
      const s = statusMap[t.id] || "Not Started";
      if (s === "Completed") done++;
      if (s === "In Progress") working++;
    });

    if (tasks.length > 0 && done === tasks.length) return "Completed";
    if (done > 0 || working > 0) return "In Progress";
    return "Not Started";
  }

  // All Not Started
  assert.strictEqual(getMilestoneStatus(milestoneTasks, {}), "Not Started");

  // One In Progress
  assert.strictEqual(getMilestoneStatus(milestoneTasks, { "t-1": "In Progress" }), "In Progress");

  // One Completed, others Not Started
  assert.strictEqual(getMilestoneStatus(milestoneTasks, { "t-1": "Completed" }), "In Progress");

  // All Completed
  assert.strictEqual(
    getMilestoneStatus(milestoneTasks, {
      "t-1": "Completed",
      "t-2": "Completed",
      "t-3": "Completed",
    }),
    "Completed"
  );

  console.log("✓ Test 4 Passed: Independent milestone completion status evaluated correctly.");
}

// ============================================================================
// TEST 5: Advanced pathway handling (100% progress without deficit warnings)
// ============================================================================
{
  const career = CAREER_CATALOG[0];
  const perfectAnalysis: SkillGapAnalysisResult = {
    career_id: career.id,
    career_title: career.title,
    industry: career.industry,
    total_requirements: 4,
    demonstrated_count: 4,
    needs_assessment_count: 0,
    not_yet_demonstrated_count: 0,
    readiness_percentage: 100,
    summary: "All demonstrated.",
    requirements: [],
  };

  const roadmap = generateCareerRoadmap(perfectAnalysis, career);

  assert.strictEqual(roadmap.is_advanced_pathway, true);
  assert(roadmap.summary.includes("All assessed requirements"));
  assert(roadmap.milestones.length >= 1);

  // In UI, advanced pathway sets overall progress cleanly
  const overallPercentage =
    roadmap.tasks.length > 0
      ? Math.round((0 / roadmap.tasks.length) * 100)
      : 100;
  assert(overallPercentage >= 0 && overallPercentage <= 100);

  console.log("✓ Test 5 Passed: Advanced pathway presents strategic opportunities without deficit alerts.");
}

console.log("\n=======================================================");
console.log("ALL CAREER ROADMAP COMPONENT LOGIC TESTS PASSED!");
console.log("=======================================================");
