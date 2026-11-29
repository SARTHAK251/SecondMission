"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Target,
  Briefcase,
  CheckCircle2,
  TrendingUp,
  Compass,
  Award,
  RefreshCw,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Lock,
  Info,
  Sparkles,
  BarChart3,
} from "lucide-react";
import type { CareerMatch } from "@/types/career";

interface CareerRecommendationsSectionProps {
  isOnboardingComplete: boolean;
  onSelectCareer?: (careerId: string) => void;
  selectedCareerId?: string | null;
}

export default function CareerRecommendationsSection({
  isOnboardingComplete,
  onSelectCareer,
  selectedCareerId = null,
}: CareerRecommendationsSectionProps) {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<CareerMatch[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresTranslation, setRequiresTranslation] = useState<boolean>(false);

  // 1. Fetch recommendations from GET /api/careers/recommend
  const fetchRecommendations = useCallback(async () => {
    if (!isOnboardingComplete) return;

    setLoading(true);
    setError(null);
    setRequiresTranslation(false);

    try {
      const res = await fetch("/api/careers/recommend", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const errorMsg = data?.error || "Failed to load career recommendations.";
        setError(errorMsg);

        // Check if error is due to missing skill translation
        if (
          errorMsg.toLowerCase().includes("skill translation") ||
          errorMsg.toLowerCase().includes("translate")
        ) {
          setRequiresTranslation(true);
        }
        return;
      }

      if (data?.success && Array.isArray(data?.recommendations)) {
        setRecommendations(data.recommendations);
      } else {
        setRecommendations([]);
      }
    } catch {
      setError("Network error while connecting to career recommendation engine.");
    } finally {
      setLoading(false);
    }
  }, [isOnboardingComplete]);

  // Single mount effect to avoid duplicate calls
  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  // Handler to view Skill Gap Analysis for a selected career
  const handleViewSkillGap = (careerId: string) => {
    if (onSelectCareer) {
      onSelectCareer(careerId);
    }
    router.push(`/dashboard/skill-gap?careerId=${encodeURIComponent(careerId)}`);
  };

  // Handler to view Career Transition Roadmap for a selected career
  const handleViewRoadmap = (careerId: string) => {
    if (onSelectCareer) {
      onSelectCareer(careerId);
    }
    router.push(`/dashboard/roadmap?careerId=${encodeURIComponent(careerId)}`);
  };

  // State A: Incomplete Onboarding
  if (!isOnboardingComplete) {
    return (
      <div
        className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs"
        style={{ borderColor: "#E8EAE6" }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: "#FAFAF7" }}
            >
              <Target size={20} style={{ color: "#747B73" }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold" style={{ color: "#344536" }}>
                  Civilian Career Recommendations
                </h2>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: "#FAFAF7", color: "#747B73" }}
                >
                  <Lock size={10} />
                  Locked
                </span>
              </div>
              <p className="text-xs leading-relaxed max-w-2xl" style={{ color: "#747B73" }}>
                Complete your veteran profile to activate data-driven civilian career matching. We
                mathematically match your military skills, educational background, and preferred
                industries against corporate career roles.
              </p>
            </div>
          </div>

          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95 shrink-0"
            style={{ backgroundColor: "#344536" }}
          >
            <span>Complete Onboarding</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  // State B: Loading
  if (loading && recommendations.length === 0) {
    return (
      <div
        className="bg-white rounded-2xl p-8 border shadow-xs flex flex-col items-center justify-center text-center space-y-3"
        style={{ borderColor: "#E8EAE6" }}
      >
        <Loader2 className="animate-spin" size={24} style={{ color: "#4B6043" }} />
        <p className="text-xs font-medium" style={{ color: "#747B73" }}>
          Calculating career matches against your translated skill profile...
        </p>
      </div>
    );
  }

  return (
    <div
      className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs space-y-6"
      style={{ borderColor: "#E8EAE6" }}
    >
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div
              className="h-9 w-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#FAFAF7" }}
            >
              <Target size={18} style={{ color: "#344536" }} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: "#344536" }}>
                Civilian Career Pathways
              </h2>
              <p className="text-xs" style={{ color: "#747B73" }}>
                Deterministic career matching based on demonstrated skills, education, and target preferences. Alignment Score reflects profile-to-career alignment, not employment probability.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#344536] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh Matches</span>
          </button>
        </div>
      </div>

      {/* Error / Prerequisite Alert */}
      {error && (
        <div
          role="alert"
          className="rounded-xl p-4 border flex items-start gap-3 bg-[#F5F6F3] border-[#D6DCD2] text-[#344536] text-xs shadow-xs"
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-[#4B6043]" />
          <div className="flex-1 space-y-1">
            <p className="font-semibold text-[#344536]">Career Matching Notice</p>
            <p className="leading-relaxed">{error}</p>
            {requiresTranslation && (
              <div className="pt-2">
                <a
                  href="/dashboard/skill-translation"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold text-white bg-[#344536] hover:opacity-95"
                >
                  <Sparkles size={12} />
                  <span>Translate Military Skills First</span>
                </a>
              </div>
            )}
          </div>
          <button
            onClick={() => setError(null)}
            className="text-[#4B6043] hover:text-[#344536] text-[11px] font-semibold ml-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Empty State: No matches meeting >= 60 threshold */}
      {!loading && !error && recommendations.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center bg-[#EDF1EA] space-y-3">
          <div
            className="h-12 w-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: "#EDF1EA" }}
          >
            <Compass size={20} style={{ color: "#4B6043" }} />
          </div>
          <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
            No Direct Career Matches Found
          </h3>
          <p className="text-xs leading-relaxed max-w-lg mx-auto" style={{ color: "#747B73" }}>
            We could not identify civilian careers meeting the minimum 60-point alignment score threshold with your
            current profile. Alignment scores reflect profile-to-career alignment rather than hiring probability. Our current catalogue focuses on Operations, Logistics & Supply Chain, IT & Cybersecurity, Corporate Security & Risk, Project Management, and Administration. If your background is in specialized fields (such as clinical healthcare or aviation), direct matches may be limited until those domains are added to the catalogue.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/onboarding?edit=true"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#344536] hover:opacity-95"
            >
              <span>Update Career Preferences</span>
            </Link>
            <Link
              href="/dashboard/skill-translation"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#344536]"
            >
              <span>Review Skill Translation</span>
            </Link>
          </div>
        </div>
      )}

      {/* Recommendations List (Up to 5) */}
      {recommendations.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h3
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "#344536" }}
            >
              Top Recommended Roles ({recommendations.length})
            </h3>
            <span className="text-[11px] text-[#747B73]">
              Ranked by profile-to-career alignment score (0–100), reflecting demonstrated skill overlap rather than hiring probability
            </span>
          </div>

          <div className="space-y-4">
            {recommendations.map((match) => {
              const { career, match_score, match_tier, matched_skills, matched_certifications, bridge_skills, reasons } = match;

              // Tier styling helper
              const isDirectMatch = match_tier === "Direct Match";
              const isStrongPathway = match_tier === "Strong Pathway";

              return (
                <div
                  key={career.id}
                  className="bg-white rounded-xl p-5 sm:p-6 border transition-all hover:shadow-md space-y-4"
                  style={{
                    borderColor:
                      career.id === selectedCareerId ? "#4B6043" : "#E8EAE6",
                  }}
                >
                  {/* Top line: Role, Seniority, Industry, Alignment Score */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-bold text-[#344536]">
                          {career.title}
                        </h4>
                        {career.id === selectedCareerId && (
                          <span className="rounded-full bg-[#EDF1EA] px-2 py-0.5 text-[10px] font-semibold text-[#344536]">
                            Selected career
                          </span>
                        )}
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#FAFAF7] text-[#747B73] border border-[#E8EAE6]"
                        >
                          {career.seniority_level} Level
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#747B73]">
                        <Briefcase size={13} className="shrink-0" />
                        <span className="font-medium">{career.industry}</span>
                      </div>
                    </div>

                    {/* Alignment Score & Tier Badge */}
                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          isDirectMatch
                            ? "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]"
                            : isStrongPathway
                            ? "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]"
                            : "bg-[#F5F6F3] text-[#344536] border-[#D6DCD2]"
                        }`}
                        title="Alignment Score is a measure of profile-to-career alignment, not an employment probability guarantee."
                      >
                        {isDirectMatch ? (
                          <CheckCircle2 size={14} className="text-[#4B6043]" />
                        ) : isStrongPathway ? (
                          <TrendingUp size={14} className="text-[#4B6043]" />
                        ) : (
                          <Compass size={14} className="text-[#4B6043]" />
                        )}
                        <span>Alignment Score: {match_score} &bull; {match_tier}</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="text-xs leading-relaxed text-[#252A25]">
                    {career.summary}
                  </p>

                  {/* Why this matches: Programmatic reasons */}
                  {reasons && reasons.length > 0 && (
                    <div className="bg-[#FAFAF7] rounded-lg p-3.5 border border-[#E8EAE6] space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#344536]">
                        Alignment Analysis
                      </p>
                      <ul className="space-y-1 text-xs text-[#344536]">
                        {reasons.map((reason, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-[#4B6043] font-bold">&bull;</span>
                            <span className="leading-relaxed">{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Skills Grid: Demonstrated vs Bridge Skills */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    {/* Demonstrated Skills */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-[#4B6043]" />
                        <span className="text-xs font-bold text-[#344536]">
                          Demonstrated Skills ({matched_skills.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {matched_skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#EDF1EA] text-[#344536] border border-[#D6DCD2]"
                          >
                            {skill}
                          </span>
                        ))}
                        {matched_certifications && matched_certifications.length > 0 && (
                          matched_certifications.map((cert) => (
                            <span
                              key={cert}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#F5F6F3] text-[#344536] border border-[#D6DCD2]"
                            >
                              <Award size={10} className="text-[#4B6043]" />
                              {cert}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Bridge Skills / Development Opportunities */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <TrendingUp size={13} className="text-[#747B73]" />
                        <span className="text-xs font-bold text-[#344536]">
                          Development Opportunities ({bridge_skills.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {bridge_skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#FAFAF7] text-[#747B73] border border-gray-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-500 flex items-start gap-1 pt-0.5">
                        <Info size={11} className="shrink-0 mt-0.5 text-gray-400" />
                        <span>Bridge skills are development opportunities to accelerate advancement, not confirmed deficiencies.</span>
                      </p>
                    </div>
                  </div>

                  {/* Skill Gap & Roadmap Actions */}
                  <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-[11px] text-[#747B73]">
                      Inspect competency breakdown, evidence quotes, and phased transition roadmaps.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleViewRoadmap(career.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#344536] transition-colors cursor-pointer shadow-xs"
                      >
                        <Compass size={13} />
                        <span>Roadmap</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewSkillGap(career.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-95 shrink-0 cursor-pointer shadow-xs"
                        style={{ backgroundColor: "#344536" }}
                      >
                        <BarChart3 size={13} />
                        <span>View Skill Gap</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
