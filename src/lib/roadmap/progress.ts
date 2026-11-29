import type { TaskStatus } from "@/types/roadmap";

const VALID_STATUSES: TaskStatus[] = ["Not Started", "In Progress", "Completed"];

export function loadStoredTaskStatuses(
  userId: string,
  careerId: string
): Record<string, TaskStatus> {
  if (typeof window === "undefined" || !userId || !careerId) return {};

  try {
    const raw = window.localStorage.getItem(
      `sm_roadmap_progress_${userId}_${careerId}`
    );
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const validated: Record<string, TaskStatus> = {};
    for (const [taskId, status] of Object.entries(parsed)) {
      if (VALID_STATUSES.includes(status as TaskStatus)) {
        validated[taskId] = status as TaskStatus;
      }
    }
    return validated;
  } catch {
    return {};
  }
}

export function saveStoredTaskStatuses(
  userId: string,
  careerId: string,
  statuses: Record<string, TaskStatus>
) {
  if (typeof window === "undefined" || !userId || !careerId) return;

  try {
    window.localStorage.setItem(
      `sm_roadmap_progress_${userId}_${careerId}`,
      JSON.stringify(statuses)
    );
  } catch {
    return;
  }
}

export function calculateRoadmapProgress(
  tasks: Array<{ id: string; status?: TaskStatus }>,
  storedStatuses: Record<string, TaskStatus>
) {
  let completedTasks = 0;
  let inProgressTasks = 0;

  for (const task of tasks) {
    const status = storedStatuses[task.id] || task.status || "Not Started";
    if (status === "Completed") completedTasks++;
    if (status === "In Progress") inProgressTasks++;
  }

  return {
    totalTasks: tasks.length,
    completedTasks,
    inProgressTasks,
    percentage:
      tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 100,
  };
}
