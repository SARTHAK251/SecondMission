"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  HelpCircle,
  Compass,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  RefreshCw,
  Loader2,
  AlertTriangle,
  Briefcase,
  Quote,
  Info,
  Sparkles,
  Lock,
  ArrowRight,
  Target,
} from "lucide-react";
import type { CareerSkillRequirement } from "@/types/analysis";

interface SkillGapApiResponse {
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
  analysis: {
    career_id: string;
    career_title: string;
    industry: string;
    total_requirements: number;
    demonstrated_count: number;
    needs_assessment_count: number;
    not_yet_demonstrated_count: number;
    readiness_percentage: number;
    summary: string;
    requirements: CareerSkillRequirement[];
  };
  summary: string;
  total_requirements: number;
  demonstrated_count: number;
  needs_assessment_count: number;
  not_yet_demonstrated_count: number;
  readiness_percentage: number;
  requirements: CareerSkillRequirement[];
}

interface SkillGapAnalysisSectionProps {
  isOnboardingComplete: boolean;
  initialCareerId?: string | null;
}

export default function SkillGapAnalysisSection({
  isOnboardingComplete,
  initialCareerId = null,
}: SkillGapAnalysisSectionProps) {
  const [selectedCareerId, setSelectedCareerId] = useState<string | null>(
    initialCareerId
  );
  const [analysisData, setAnalysisData] = useState<SkillGapApiResponse | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresTranslation, setRequiresTranslation] = useState<boolean>(false);
  const [filter, setFilter] = useState<
    "all" | "demonstrated" | "needs_assessment" | "not_yet_demonstrated"
  >("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // In-memory cache to prevent duplicate requests when switching between careers
  const cacheRef = useRef<Record<string, SkillGapApiResponse>>({});

  // Fetch skill gap analysis from API
  const fetchAnalysis = useCallback(
    async (careerId: string, forceRefresh = false) => {
      if (!isOnboardingComplete || !careerId) return;

      // 1. Check in-memory cache if not forced
      if (!forceRefresh && cacheRef.current[careerId]) {
        setAnalysisData(cacheRef.current[careerId]);
        setError(null);
        setRequiresTranslation(false);
        // Expand demonstrated items by default
        const initialExpanded = new Set<string>();
        cacheRef.current[careerId].requirements.forEach((req) => {
          if (req.classification === "demonstrated" || req.classification === "needs_assessment") {
            initialExpanded.add(req.id);
          }
        });
        setExpandedIds(initialExpanded);
        return;
      }

      setLoading(true);
      setError(null);
      setRequiresTranslation(false);

      try {
        const res = await fetch(
          `/api/careers/${encodeURIComponent(careerId)}/skill-gap`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }
        );

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          const errorMsg =
            data?.error || "Failed to load skill gap analysis for this career.";
          setError(errorMsg);

          if (
            errorMsg.toLowerCase().includes("translation") ||
            errorMsg.toLowerCase().includes("translate") ||
            errorMsg.toLowerCase().includes("responsibilities")
          ) {
            setRequiresTranslation(true);
          }
          setAnalysisData(null);
          return;
        }

        if (data?.success) {
          cacheRef.current[careerId] = data;
          setAnalysisData(data);

          // Expand demonstrated and needs_assessment requirements by default
          const initialExpanded = new Set<string>();
          if (Array.isArray(data.requirements)) {
            data.requirements.forEach((req: CareerSkillRequirement) => {
              if (
                req.classification === "demonstrated" ||
                req.classification === "needs_assessment"
              ) {
                initialExpanded.add(req.id);
              }
            });
          }
          setExpandedIds(initialExpanded);
        } else {
          setError("Invalid response format received from skill gap engine.");
          setAnalysisData(null);
        }
      } catch {
        setError(
          "Network error while connecting to the skill gap analysis engine."
        );
        setAnalysisData(null);
      } finally {
        setLoading(false);
      }
    },
    [isOnboardingComplete]
  );

  // Listen for custom selection events from Career Recommendations cards
  useEffect(() => {
    const handleSelectEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ careerId: string }>;
      const targetId = customEvent.detail?.careerId;
      if (targetId) {
        setSelectedCareerId(targetId);
        fetchAnalysis(targetId);
      }
    };

    window.addEventListener(
      "select-career-skill-gap",
      handleSelectEvent as EventListener
    );

    return () => {
      window.removeEventListener(
        "select-career-skill-gap",
        handleSelectEvent as EventListener
      );
    };
  }, [fetchAnalysis]);

  // Handle initialCareerId change
  useEffect(() => {
    if (initialCareerId) {
      setSelectedCareerId(initialCareerId);
      fetchAnalysis(initialCareerId);
    }
  }, [initialCareerId, fetchAnalysis]);

  // Toggle individual requirement expansion
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Expand / collapse all
  const toggleExpandAll = () => {
    if (!analysisData?.requirements) return;
    if (expandedIds.size === analysisData.requirements.length) {
      setExpandedIds(new Set());
    } else {
      const allIds = new Set(analysisData.requirements.map((r) => r.id));
      setExpandedIds(allIds);
    }
  };

  // Scroll back to recommendations section
  const handleBackToRecommendations = () => {
    const el = document.getElementById("career-recommendations-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filter requirements
  const filteredRequirements =
    analysisData?.requirements.filter((req) => {
      if (filter === "all") return true;
      return req.classification === filter;
    }) || [];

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
              <BarChart3 size={20} style={{ color: "#456789" }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold" style={{ color: "#142B45" }}>
                  Skill Gap Analysis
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
                Complete your veteran profile to activate in-depth skill gap
                analyses. We mathematically compare your translated military
                competencies against corporate requirements for any civilian
                career.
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
  // STATE B: Initial State (No Career Selected Yet)
  // --------------------------------------------------------------------------
  if (!selectedCareerId && !loading && !analysisData) {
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
            <BarChart3 size={18} style={{ color: "#142B45" }} />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: "#142B45" }}>
              Civilian Skill Gap Analysis
            </h2>
            <p className="text-xs" style={{ color: "#456789" }}>
              Detailed competency-by-competency breakdown of demonstrated skills and development pathways.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center bg-[#FAFCFF] space-y-3">
          <div
            className="h-12 w-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: "#F0F4F8" }}
          >
            <Target size={20} style={{ color: "#C5A059" }} />
          </div>
          <h3 className="text-sm font-bold" style={{ color: "#142B45" }}>
            Select a Recommended Career to View Skill Gap
          </h3>
          <p
            className="text-xs leading-relaxed max-w-lg mx-auto"
            style={{ color: "#456789" }}
          >
            Click <strong className="text-[#142B45]">View Skill Gap Analysis</strong> on any role in the
            Civilian Career Pathways section above to inspect your demonstrated competencies,
            uncover areas for targeted assessment, and review opportunities for civilian credentialing.
          </p>
          <div className="pt-2">
            <button
              onClick={handleBackToRecommendations}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#142B45] hover:opacity-95 cursor-pointer shadow-xs"
            >
              <Compass size={13} />
              <span>Browse Career Recommendations</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE C: Loading
  // --------------------------------------------------------------------------
  if (loading && !analysisData) {
    return (
      <div
        className="bg-white rounded-2xl p-8 border shadow-xs flex flex-col items-center justify-center text-center space-y-3"
        style={{ borderColor: "#E8EDF3" }}
      >
        <Loader2 className="animate-spin" size={24} style={{ color: "#C5A059" }} />
        <p className="text-xs font-medium" style={{ color: "#456789" }}>
          Evaluating competencies and grounded evidence for selected career...
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE D: Error State
  // --------------------------------------------------------------------------
  if (error && !analysisData) {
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
              <BarChart3 size={18} style={{ color: "#142B45" }} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: "#142B45" }}>
                Skill Gap Analysis
              </h2>
              <p className="text-xs" style={{ color: "#456789" }}>
                Competency evaluation service notice
              </p>
            </div>
          </div>
          <button
            onClick={handleBackToRecommendations}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#456789] hover:text-[#142B45]"
          >
            <ArrowLeft size={13} />
            <span>Back to Recommendations</span>
          </button>
        </div>

        <div
          role="alert"
          className="rounded-xl p-4 border flex items-start gap-3 bg-amber-50 border-amber-200 text-amber-900 text-xs shadow-xs"
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600" />
          <div className="flex-1 space-y-1">
            <p className="font-semibold text-amber-950">
              Unable to Complete Skill Gap Analysis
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
              onClick={() => fetchAnalysis(selectedCareerId, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#142B45] cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Retry Analysis</span>
            </button>
          )}
          <button
            onClick={() => {
              setSelectedCareerId(null);
              setAnalysisData(null);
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
  // STATE E: Success (Active Analysis Rendered)
  // --------------------------------------------------------------------------
  const career = analysisData?.career;
  const analysis = analysisData?.analysis;

  if (!career || !analysis) return null;

  const totalReqs = analysis.total_requirements;
  const demonstratedCount = analysis.demonstrated_count;
  const needsAssessmentCount = analysis.needs_assessment_count;
  const notYetDemonstratedCount = analysis.not_yet_demonstrated_count;
  const readinessPct = analysis.readiness_percentage;

  return (
    <div
      className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs space-y-6"
      style={{ borderColor: "#E8EDF3" }}
    >
      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              onClick={handleBackToRecommendations}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#456789] hover:text-[#142B45] cursor-pointer transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Back to Pathways</span>
            </button>
            <span className="text-gray-300">&bull;</span>
            <span className="text-xs font-medium text-[#456789]">
              Skill Gap Analysis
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
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("select-career-roadmap", {
                  detail: { careerId: career.id },
                })
              );
              const el = document.getElementById("career-roadmap-section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-95 shadow-xs cursor-pointer"
            style={{ backgroundColor: "#142B45" }}
          >
            <Compass size={12} />
            <span>View Transition Roadmap</span>
            <ArrowRight size={12} />
          </button>

          <button
            onClick={() => fetchAnalysis(career.id, true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#142B45] cursor-pointer transition-colors disabled:opacity-60"
            title="Re-run analysis against latest translated profile"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Career Summary & Profile Alignment Banner */}
      <div className="bg-[#FAFCFF] rounded-xl p-4 sm:p-5 border border-[#E8EDF3] space-y-4">
        <p className="text-xs leading-relaxed text-[#202B38]">
          {career.summary}
        </p>

        {/* Profile Alignment Meter */}
        <div className="space-y-2 pt-1 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[#142B45]">Profile Alignment:</span>
              <span className="font-bold text-sm" style={{ color: "#C5A059" }}>
                {readinessPct}%
              </span>
            </div>
            <span className="text-[11px] text-[#456789]">
              {demonstratedCount} of {totalReqs} requirements demonstrated
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden flex">
            <div
              className="bg-emerald-600 h-2 transition-all duration-500"
              style={{ width: `${(demonstratedCount / totalReqs) * 100}%` }}
              title={`Demonstrated: ${demonstratedCount}`}
            />
            <div
              className="bg-amber-400 h-2 transition-all duration-500"
              style={{ width: `${(needsAssessmentCount / totalReqs) * 100}%` }}
              title={`Needs Assessment: ${needsAssessmentCount}`}
            />
            <div
              className="bg-slate-300 h-2 transition-all duration-500"
              style={{ width: `${(notYetDemonstratedCount / totalReqs) * 100}%` }}
              title={`Not Yet Demonstrated: ${notYetDemonstratedCount}`}
            />
          </div>

          <p className="text-[10px] text-gray-500 flex items-start gap-1">
            <Info size={11} className="shrink-0 mt-0.5 text-gray-400" />
            <span>
              Profile Alignment measures overlap between your demonstrated military skills and target role requirements. It reflects competency alignment, not guaranteed employment probability.
            </span>
          </p>
        </div>
      </div>

      {/* 3 Summary Classification Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* 1. Demonstrated */}
        <div
          onClick={() => setFilter(filter === "demonstrated" ? "all" : "demonstrated")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filter === "demonstrated"
              ? "ring-2 ring-emerald-500 bg-emerald-50/60 border-emerald-300"
              : "bg-white hover:bg-emerald-50/30 border-gray-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span className="text-xs font-bold text-emerald-900">Demonstrated</span>
            </div>
            <span className="text-base font-bold text-emerald-800">
              {demonstratedCount}
            </span>
          </div>
          <p className="text-[11px] text-emerald-800/80 mt-1.5 leading-snug">
            Direct evidence demonstrated in your translated profile.
          </p>
        </div>

        {/* 2. Needs Assessment */}
        <div
          onClick={() => setFilter(filter === "needs_assessment" ? "all" : "needs_assessment")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filter === "needs_assessment"
              ? "ring-2 ring-amber-500 bg-amber-50/60 border-amber-300"
              : "bg-white hover:bg-amber-50/30 border-gray-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <HelpCircle size={16} className="text-amber-600" />
              <span className="text-xs font-bold text-amber-900">Needs Assessment</span>
            </div>
            <span className="text-base font-bold text-amber-800">
              {needsAssessmentCount}
            </span>
          </div>
          <p className="text-[11px] text-amber-800/80 mt-1.5 leading-snug">
            Partial or related background identified; assessment recommended.
          </p>
        </div>

        {/* 3. Not Yet Demonstrated */}
        <div
          onClick={() => setFilter(filter === "not_yet_demonstrated" ? "all" : "not_yet_demonstrated")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filter === "not_yet_demonstrated"
              ? "ring-2 ring-slate-500 bg-slate-100 border-slate-300"
              : "bg-white hover:bg-slate-50 border-gray-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Compass size={16} className="text-slate-600" />
              <span className="text-xs font-bold text-slate-800">Not Yet Demonstrated</span>
            </div>
            <span className="text-base font-bold text-slate-800">
              {notYetDemonstratedCount}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
            No relevant evidence found in your profile; pathway to develop.
          </p>
        </div>
      </div>

      {/* Requirement Breakdown Section */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45]">
              Requirement Breakdown ({filteredRequirements.length})
            </h3>
            {filter !== "all" && (
              <button
                onClick={() => setFilter("all")}
                className="text-[11px] font-semibold text-[#456789] hover:underline cursor-pointer"
              >
                (Show All)
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={toggleExpandAll}
              className="text-[11px] font-semibold text-[#456789] hover:text-[#142B45] cursor-pointer"
            >
              {expandedIds.size === analysis.requirements.length
                ? "Collapse All"
                : "Expand All"}
            </button>
          </div>
        </div>

        {/* Requirements List */}
        <div className="space-y-3">
          {filteredRequirements.map((req) => {
            const isExpanded = expandedIds.has(req.id);
            const isDemonstrated = req.classification === "demonstrated";
            const isNeedsAssessment = req.classification === "needs_assessment";

            return (
              <div
                key={req.id}
                className="rounded-xl border transition-all bg-white"
                style={{ borderColor: "#E8EDF3" }}
              >
                {/* Requirement Header Bar */}
                <div
                  onClick={() => toggleExpand(req.id)}
                  className="p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-gray-50/60 rounded-xl"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Classification Icon */}
                    <div className="shrink-0">
                      {isDemonstrated ? (
                        <CheckCircle2 size={16} className="text-emerald-600" />
                      ) : isNeedsAssessment ? (
                        <HelpCircle size={16} className="text-amber-600" />
                      ) : (
                        <Compass size={16} className="text-slate-500" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#142B45] truncate">
                          {req.requirement_name}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                          {req.requirement_type === "core_competency"
                            ? "Core Competency"
                            : "Required Skill"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Classification Badge (No Alarming Red) */}
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                        isDemonstrated
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : isNeedsAssessment
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {isDemonstrated
                        ? "Demonstrated"
                        : isNeedsAssessment
                        ? "Needs Assessment"
                        : "Not Yet Demonstrated"}
                    </span>

                    <button
                      type="button"
                      aria-label={isExpanded ? "Collapse requirement" : "Expand requirement"}
                      className="text-gray-400 hover:text-gray-600 p-1"
                    >
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {/* Collapsible Details Panel */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-gray-100 space-y-3 bg-[#FAFCFF] rounded-b-xl text-xs">
                    {/* Grounded Explanation */}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block mb-0.5">
                        Analysis Rationale
                      </span>
                      <p className="text-gray-800 leading-relaxed">
                        {req.explanation}
                      </p>
                    </div>

                    {/* Related Demonstrated Skill */}
                    {req.related_skill && (
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                          Related Profile Skill:
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-800 font-medium text-[11px]">
                          {req.related_skill}
                        </span>
                      </div>
                    )}

                    {/* Supporting Grounded Evidence Quote */}
                    {req.evidence_quote && (
                      <div className="bg-white rounded-lg p-3 border border-gray-200 space-y-1">
                        <div className="flex items-center gap-1.5 text-[#C5A059]">
                          <Quote size={12} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            Supporting Service Evidence Quote
                          </span>
                        </div>
                        <p className="text-xs italic text-gray-700 leading-relaxed pl-1">
                          &ldquo;{req.evidence_quote}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
