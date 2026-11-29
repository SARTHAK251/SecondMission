"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Compass,
  CheckCircle2,
  Clock,
  Circle,
  Calendar,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Loader2,
  AlertTriangle,
  Briefcase,
  BookOpen,
  Award,
  FileCheck,
  Sparkles,
  Lock,
  BarChart3,
  Check,
  ShieldCheck,
  Info,
} from "lucide-react";
import type {
  CareerTransitionRoadmap,
  DevelopmentTask,
  TaskStatus,
  RoadmapMilestone,
} from "@/types/roadmap";

interface RoadmapApiResponse {
  success: boolean;
  career: {
    id: string;
    title: string;
    industry: string;
    seniority_level: string;
    summary: string;
    min_education_rank?: number;
    preferred_certifications?: string[];
  };
  roadmap: CareerTransitionRoadmap;
}

interface CareerTransitionRoadmapSectionProps {
  isOnboardingComplete: boolean;
  userId: string;
  initialCareerId?: string | null;
}

const VALID_STATUSES: TaskStatus[] = ["Not Started", "In Progress", "Completed"];

/**
 * Validates and safely loads user task statuses from browser localStorage.
 * Scoped strictly to authenticated user.id and careerId.
 */
function loadStoredTaskStatuses(
  userId: string,
  careerId: string
): Record<string, TaskStatus> {
  if (typeof window === "undefined" || !userId || !careerId) return {};

  try {
    const storageKey = `sm_roadmap_progress_${userId}_${careerId}`;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};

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
    // Malformed JSON or localStorage access restricted
    return {};
  }
}

/**
 * Safely persists task statuses in browser localStorage.
 */
function saveStoredTaskStatuses(
  userId: string,
  careerId: string,
  statuses: Record<string, TaskStatus>
) {
  if (typeof window === "undefined" || !userId || !careerId) return;

  try {
    const storageKey = `sm_roadmap_progress_${userId}_${careerId}`;
    localStorage.setItem(storageKey, JSON.stringify(statuses));
  } catch {
    // Quota exceeded or disabled
  }
}

export default function CareerTransitionRoadmapSection({
  isOnboardingComplete,
  userId,
  initialCareerId = null,
}: CareerTransitionRoadmapSectionProps) {
  const [selectedCareerId, setSelectedCareerId] = useState<string | null>(
    initialCareerId
  );
  const [roadmapData, setRoadmapData] = useState<RoadmapApiResponse | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresTranslation, setRequiresTranslation] = useState<boolean>(false);
  const [taskStatuses, setTaskStatuses] = useState<Record<string, TaskStatus>>({});
  const [isClient, setIsClient] = useState<boolean>(false);

  // In-memory cache to prevent duplicate network calls when switching careers
  const cacheRef = useRef<Record<string, RoadmapApiResponse>>({});

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Fetch roadmap from API
  const fetchRoadmap = useCallback(
    async (careerId: string, forceRefresh = false) => {
      if (!isOnboardingComplete || !careerId) return;

      // 1. Check in-memory cache
      if (!forceRefresh && cacheRef.current[careerId]) {
        const cached = cacheRef.current[careerId];
        setRoadmapData(cached);
        setError(null);
        setRequiresTranslation(false);
        setTaskStatuses(loadStoredTaskStatuses(userId, careerId));
        return;
      }

      setLoading(true);
      setError(null);
      setRequiresTranslation(false);

      try {
        const res = await fetch(
          `/api/careers/${encodeURIComponent(careerId)}/roadmap`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }
        );

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          const errorMsg =
            data?.error || "Failed to load transition roadmap for this career.";
          setError(errorMsg);

          if (
            errorMsg.toLowerCase().includes("translation") ||
            errorMsg.toLowerCase().includes("translate") ||
            errorMsg.toLowerCase().includes("responsibilities")
          ) {
            setRequiresTranslation(true);
          }
          setRoadmapData(null);
          return;
        }

        if (data?.success && data?.roadmap) {
          cacheRef.current[careerId] = data;
          setRoadmapData(data);
          setTaskStatuses(loadStoredTaskStatuses(userId, careerId));
        } else {
          setError("Invalid response format received from roadmap engine.");
          setRoadmapData(null);
        }
      } catch {
        setError(
          "Network error while connecting to the career roadmap engine."
        );
        setRoadmapData(null);
      } finally {
        setLoading(false);
      }
    },
    [isOnboardingComplete, userId]
  );

  // Listen for selection event from recommendations or skill gap section
  useEffect(() => {
    const handleSelectEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ careerId: string }>;
      const targetId = customEvent.detail?.careerId;
      if (targetId) {
        setSelectedCareerId(targetId);
        fetchRoadmap(targetId);
      }
    };

    window.addEventListener(
      "select-career-roadmap",
      handleSelectEvent as EventListener
    );

    return () => {
      window.removeEventListener(
        "select-career-roadmap",
        handleSelectEvent as EventListener
      );
    };
  }, [fetchRoadmap]);

  // Handle initial career selection
  useEffect(() => {
    if (initialCareerId) {
      setSelectedCareerId(initialCareerId);
      fetchRoadmap(initialCareerId);
    }
  }, [initialCareerId, fetchRoadmap]);

  // Load stored statuses when career changes
  useEffect(() => {
    if (selectedCareerId && userId) {
      setTaskStatuses(loadStoredTaskStatuses(userId, selectedCareerId));
    }
  }, [selectedCareerId, userId]);

  // Update task status
  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    if (!selectedCareerId) return;

    setTaskStatuses((prev) => {
      const next = { ...prev, [taskId]: newStatus };
      saveStoredTaskStatuses(userId, selectedCareerId, next);
      return next;
    });
  };

  // Scroll helpers
  const handleBackToRecommendations = () => {
    const el = document.getElementById("career-recommendations-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleOpenSkillGap = () => {
    if (!selectedCareerId) return;
    window.dispatchEvent(
      new CustomEvent("select-career-skill-gap", {
        detail: { careerId: selectedCareerId },
      })
    );
    const el = document.getElementById("skill-gap-analysis-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // --------------------------------------------------------------------------
  // STATE A: Incomplete Onboarding
  // --------------------------------------------------------------------------
  if (!isOnboardingComplete) {
    return (
      <div
        className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs"
        style={{ borderColor: "#E8EDF3" }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: "#F5F7FA" }}
            >
              <Compass size={20} style={{ color: "#456789" }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold" style={{ color: "#142B45" }}>
                  Career Transition Roadmap
                </h2>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: "#F5F7FA", color: "#456789" }}
                >
                  <Lock size={10} />
                  Locked
                </span>
              </div>
              <p
                className="text-xs leading-relaxed max-w-2xl"
                style={{ color: "#456789" }}
              >
                Complete your veteran profile to activate personalized, phased transition
                roadmaps. We convert your skill gap analysis into focused milestones,
                learning actions, and timeline targets.
              </p>
            </div>
          </div>

          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95 shrink-0"
            style={{ backgroundColor: "#142B45" }}
          >
            <span>Complete Onboarding</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE B: Initial State (No Career Selected)
  // --------------------------------------------------------------------------
  if (!selectedCareerId && !loading && !roadmapData) {
    return (
      <div
        className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs space-y-5"
        style={{ borderColor: "#E8EDF3" }}
      >
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div
            className="h-9 w-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#F5F7FA" }}
          >
            <Compass size={18} style={{ color: "#142B45" }} />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: "#142B45" }}>
              Career Transition Roadmap
            </h2>
            <p className="text-xs" style={{ color: "#456789" }}>
              Phased milestones, actionable tasks, and targeted timelines for civilian roles.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center bg-[#FAFCFF] space-y-3">
          <div
            className="h-12 w-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: "#F0F4F8" }}
          >
            <Compass size={20} style={{ color: "#C5A059" }} />
          </div>
          <h3 className="text-sm font-bold" style={{ color: "#142B45" }}>
            Select a Career to View Your Transition Roadmap
          </h3>
          <p
            className="text-xs leading-relaxed max-w-lg mx-auto"
            style={{ color: "#456789" }}
          >
            Choose any civilian career from your recommendations or skill gap analysis to
            generate a tailored, milestone-based roadmap. Track task completion locally as you
            prepare for your corporate transition.
          </p>
          <div className="pt-2">
            <button
              onClick={handleBackToRecommendations}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#142B45] hover:opacity-95 cursor-pointer shadow-xs"
            >
              <Compass size={13} />
              <span>Browse Career Pathways</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE C: Loading
  // --------------------------------------------------------------------------
  if (loading && !roadmapData) {
    return (
      <div
        className="bg-white rounded-2xl p-8 border shadow-xs flex flex-col items-center justify-center text-center space-y-3"
        style={{ borderColor: "#E8EDF3" }}
      >
        <Loader2 className="animate-spin" size={24} style={{ color: "#C5A059" }} />
        <p className="text-xs font-medium" style={{ color: "#456789" }}>
          Generating personalized transition roadmap and milestones...
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE D: Error State
  // --------------------------------------------------------------------------
  if (error && !roadmapData) {
    return (
      <div
        className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs space-y-5"
        style={{ borderColor: "#E8EDF3" }}
      >
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div
              className="h-9 w-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#F5F7FA" }}
            >
              <Compass size={18} style={{ color: "#142B45" }} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: "#142B45" }}>
                Career Transition Roadmap
              </h2>
              <p className="text-xs" style={{ color: "#456789" }}>
                Roadmap service notice
              </p>
            </div>
          </div>
          <button
            onClick={handleBackToRecommendations}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#456789] hover:text-[#142B45]"
          >
            <ArrowLeft size={13} />
            <span>Back to Pathways</span>
          </button>
        </div>

        <div
          role="alert"
          className="rounded-xl p-4 border flex items-start gap-3 bg-amber-50 border-amber-200 text-amber-900 text-xs shadow-xs"
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600" />
          <div className="flex-1 space-y-1">
            <p className="font-semibold text-amber-950">
              Unable to Generate Transition Roadmap
            </p>
            <p className="leading-relaxed">{error}</p>
            {requiresTranslation && (
              <div className="pt-2">
                <a
                  href="#skill-translation"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold text-white bg-[#142B45] hover:opacity-95"
                >
                  <Sparkles size={12} />
                  <span>Go to Military Skill Translation</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          {selectedCareerId && (
            <button
              onClick={() => fetchRoadmap(selectedCareerId, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#142B45] cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Retry Roadmap</span>
            </button>
          )}
          <button
            onClick={() => {
              setSelectedCareerId(null);
              setRoadmapData(null);
              setError(null);
            }}
            className="text-xs font-semibold text-[#456789] hover:underline"
          >
            Clear Selection
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE E: Active Roadmap Rendered
  // --------------------------------------------------------------------------
  const career = roadmapData?.career;
  const roadmap = roadmapData?.roadmap;

  if (!career || !roadmap) return null;

  // Calculate live progress from taskStatuses
  const tasks = roadmap.tasks || [];
  const totalTasks = tasks.length;

  let completedTasksCount = 0;
  let inProgressTasksCount = 0;

  tasks.forEach((t) => {
    const currentStatus = (isClient ? taskStatuses[t.id] : undefined) || t.status || "Not Started";
    if (currentStatus === "Completed") completedTasksCount++;
    if (currentStatus === "In Progress") inProgressTasksCount++;
  });

  const remainingTasksCount = totalTasks - completedTasksCount;
  const overallPercentage =
    totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 100;

  return (
    <div
      className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs space-y-6"
      style={{ borderColor: "#E8EDF3" }}
    >
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              onClick={handleBackToRecommendations}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#456789] hover:text-[#142B45] cursor-pointer transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Pathways</span>
            </button>
            <span className="text-gray-300">&bull;</span>
            <button
              onClick={handleOpenSkillGap}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#456789] hover:text-[#142B45] cursor-pointer transition-colors"
            >
              <BarChart3 size={13} />
              <span>Skill Gap Analysis</span>
            </button>
            <span className="text-gray-300">&bull;</span>
            <span className="text-xs font-medium text-[#142B45]">
              Transition Roadmap
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <h2 className="text-lg font-bold text-[#142B45]">
              {career.title}
            </h2>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F5F7FA] text-[#456789] border border-[#E8EDF3]">
              {career.seniority_level} Level
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#456789]">
              <Briefcase size={12} />
              {career.industry}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => fetchRoadmap(career.id, true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#142B45] cursor-pointer transition-colors disabled:opacity-60"
            title="Regenerate roadmap based on latest translation"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Advanced Pathway Banner (When 100% Demonstrated) */}
      {roadmap.is_advanced_pathway && (
        <div className="bg-emerald-50 rounded-xl p-4 sm:p-5 border border-emerald-200 flex items-start gap-3.5">
          <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-emerald-950">
              Outstanding Alignment &bull; Advanced Strategic Transition Pathway
            </h3>
            <p className="text-xs text-emerald-900/90 leading-relaxed">
              All core competencies and required skills for {career.title} are demonstrated in
              your translated profile. Your roadmap focuses on strategic executive positioning,
              peer network integration, and thought leadership.
            </p>
          </div>
        </div>
      )}

      {/* Roadmap Overview Card */}
      <div className="bg-[#FAFCFF] rounded-xl p-4 sm:p-5 border border-[#E8EDF3] space-y-4">
        <p className="text-xs leading-relaxed text-[#202B38]">
          {roadmap.summary}
        </p>

        {/* Progress Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-gray-100">
          <div className="bg-white p-3 rounded-lg border border-gray-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
              Roadmap Progress
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base font-bold text-[#142B45]">
                {overallPercentage}%
              </span>
              <span className="text-[10px] text-gray-400">completed</span>
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg border border-gray-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
              Development Tasks
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base font-bold text-[#142B45]">
                {completedTasksCount}
              </span>
              <span className="text-[10px] text-gray-400">of {totalTasks} done</span>
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg border border-gray-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
              Target Timeline
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base font-bold text-[#142B45]">
                ~{roadmap.estimated_total_weeks}
              </span>
              <span className="text-[10px] text-gray-400">weeks total</span>
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg border border-gray-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
              Remaining Tasks
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base font-bold text-[#C5A059]">
                {remainingTasksCount}
              </span>
              <span className="text-[10px] text-gray-400">to complete</span>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden flex">
            <div
              className="bg-emerald-600 h-2 transition-all duration-300"
              style={{ width: `${overallPercentage}%` }}
              title={`Completed: ${overallPercentage}%`}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-gray-400">
            <span className="flex items-center gap-1">
              <ShieldCheck size={11} className="text-gray-400" />
              <span>Task progress is saved locally to your device browser</span>
            </span>
            <span>{completedTasksCount} / {totalTasks} Tasks Completed</span>
          </div>
        </div>
      </div>

      {/* Milestones and Phased Task Sequence */}
      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45]">
            Transition Milestones ({roadmap.milestones.length})
          </h3>
          <span className="text-[11px] text-[#456789]">
            Sequential execution recommended to build foundational capability
          </span>
        </div>

        {/* Milestones Container */}
        <div className="space-y-6">
          {roadmap.milestones.map((milestone: RoadmapMilestone) => {
            // Calculate milestone-specific progress
            const milestoneTasks = milestone.tasks || [];
            let milestoneDoneCount = 0;
            let milestoneInProgressCount = 0;

            milestoneTasks.forEach((t) => {
              const status =
                (isClient ? taskStatuses[t.id] : undefined) || t.status || "Not Started";
              if (status === "Completed") milestoneDoneCount++;
              if (status === "In Progress") milestoneInProgressCount++;
            });

            const isMilestoneCompleted =
              milestoneTasks.length > 0 &&
              milestoneDoneCount === milestoneTasks.length;
            const isMilestoneInProgress =
              milestoneDoneCount > 0 || milestoneInProgressCount > 0;

            return (
              <div
                key={milestone.milestone_number}
                className="rounded-xl border bg-white overflow-hidden"
                style={{ borderColor: "#E8EDF3" }}
              >
                {/* Milestone Header Banner */}
                <div className="p-4 sm:p-5 bg-[#FAFCFF] border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#142B45] text-white">
                        Milestone {milestone.milestone_number}
                      </span>
                      <h4 className="text-sm font-bold text-[#142B45]">
                        {milestone.title}
                      </h4>
                    </div>
                    <p className="text-xs text-[#456789] leading-snug">
                      {milestone.objective}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#456789] bg-white px-2.5 py-1 rounded-md border border-gray-200">
                      <Calendar size={12} className="text-[#C5A059]" />
                      {milestone.target_timeline}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                        isMilestoneCompleted
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : isMilestoneInProgress
                          ? "bg-blue-50 text-blue-800 border-blue-200"
                          : "bg-gray-100 text-gray-700 border-gray-200"
                      }`}
                    >
                      {isMilestoneCompleted ? (
                        <>
                          <CheckCircle2 size={12} className="text-emerald-600" />
                          <span>Completed ({milestoneDoneCount}/{milestoneTasks.length})</span>
                        </>
                      ) : isMilestoneInProgress ? (
                        <>
                          <Clock size={12} className="text-blue-600" />
                          <span>In Progress ({milestoneDoneCount}/{milestoneTasks.length})</span>
                        </>
                      ) : (
                        <>
                          <Circle size={12} className="text-gray-400" />
                          <span>Not Started (0/{milestoneTasks.length})</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Milestone Tasks */}
                <div className="p-4 sm:p-5 space-y-4">
                  {milestoneTasks.map((task: DevelopmentTask) => {
                    const currentStatus =
                      (isClient ? taskStatuses[task.id] : undefined) ||
                      task.status ||
                      "Not Started";

                    const isDone = currentStatus === "Completed";
                    const isWorking = currentStatus === "In Progress";

                    return (
                      <div
                        key={task.id}
                        className={`rounded-xl p-4 border transition-all ${
                          isDone
                            ? "bg-emerald-50/20 border-emerald-200"
                            : isWorking
                            ? "bg-blue-50/20 border-blue-200"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        {/* Task Top Row: Skill, Priority, Timeline, Status Toggles */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h5 className="text-xs font-bold text-[#142B45]">
                                {task.skill_name}
                              </h5>

                              {/* Priority Badge */}
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                  task.priority === "High"
                                    ? "bg-amber-50 text-amber-900 border-amber-300"
                                    : task.priority === "Medium"
                                    ? "bg-blue-50 text-blue-900 border-blue-200"
                                    : "bg-slate-100 text-slate-700 border-slate-200"
                                }`}
                              >
                                {task.priority} Priority
                              </span>

                              <span className="text-[10px] font-medium text-gray-500">
                                ~{task.estimated_duration_weeks} weeks
                              </span>
                            </div>

                            <p className="text-[11px] text-gray-600 leading-relaxed">
                              {task.reason}
                            </p>
                          </div>

                          {/* Task Progress Selector */}
                          <div className="flex items-center gap-1 shrink-0 bg-[#F5F7FA] p-1 rounded-lg border border-gray-200">
                            {(["Not Started", "In Progress", "Completed"] as TaskStatus[]).map(
                              (statusOption) => {
                                const isSelected = currentStatus === statusOption;
                                return (
                                  <button
                                    key={statusOption}
                                    type="button"
                                    onClick={() => handleStatusChange(task.id, statusOption)}
                                    className={`px-2.5 py-1 rounded text-[10px] font-semibold transition-all cursor-pointer ${
                                      isSelected
                                        ? statusOption === "Completed"
                                          ? "bg-emerald-600 text-white shadow-xs"
                                          : statusOption === "In Progress"
                                          ? "bg-[#142B45] text-white shadow-xs"
                                          : "bg-white text-gray-800 shadow-xs border border-gray-200"
                                        : "text-gray-500 hover:text-gray-800"
                                    }`}
                                  >
                                    {statusOption === "Completed" && isSelected && (
                                      <Check size={10} className="inline mr-1" />
                                    )}
                                    {statusOption}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>

                        {/* Recommended Action Box */}
                        <div className="mt-3 bg-[#FAFCFF] rounded-lg p-3 border border-gray-100 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#142B45] block">
                            Recommended Learning Action
                          </span>
                          <p className="text-xs text-gray-800 leading-relaxed">
                            {task.recommended_action}
                          </p>
                        </div>

                        {/* Learning Resources */}
                        {task.learning_resources && task.learning_resources.length > 0 && (
                          <div className="mt-3 space-y-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                              Suggested Resource Categories
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {task.learning_resources.map((res, rIdx) => (
                                <div
                                  key={rIdx}
                                  className="bg-white p-2.5 rounded-lg border border-gray-200 space-y-1 text-xs"
                                >
                                  <div className="flex items-center gap-1.5">
                                    {res.category === "Professional Certification" ? (
                                      <Award size={12} className="text-[#C5A059] shrink-0" />
                                    ) : res.category === "Practical Project" ? (
                                      <FileCheck size={12} className="text-blue-600 shrink-0" />
                                    ) : (
                                      <BookOpen size={12} className="text-[#142B45] shrink-0" />
                                    )}
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#F5F7FA] text-[#456789]">
                                      {res.category}
                                    </span>
                                  </div>
                                  <p className="font-semibold text-gray-900 text-[11px] leading-snug">
                                    {res.title}
                                  </p>
                                  <p className="text-[10px] text-gray-500 leading-tight">
                                    {res.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
