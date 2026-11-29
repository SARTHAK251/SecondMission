"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BrainCircuit,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Quote,
  RefreshCw,
  Database,
  Lock,
  FileEdit,
} from "lucide-react";
import type { TranslationResponse } from "@/lib/validations/translation";

interface SkillTranslationSectionProps {
  isOnboardingComplete: boolean;
}

export default function SkillTranslationSection({
  isOnboardingComplete,
}: SkillTranslationSectionProps) {
  const [translation, setTranslation] = useState<TranslationResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [translating, setTranslating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cached, setCached] = useState<boolean>(false);

  // 1. Fetch existing translation on mount if onboarding is complete
  useEffect(() => {
    if (!isOnboardingComplete) return;

    let isMounted = true;
    async function fetchExistingTranslation() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/translate", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (res.status === 404) {
          if (isMounted) setTranslation(null);
          return;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          if (isMounted) {
            setError(errData?.error || "Failed to load existing translation.");
          }
          return;
        }

        const data = await res.json();
        if (isMounted) {
          if (data?.success && data?.translation) {
            setTranslation(data.translation);
            setCached(true);
          } else {
            setTranslation(null);
          }
        }
      } catch {
        if (isMounted) {
          setError("Network error while loading existing translation.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchExistingTranslation();

    return () => {
      isMounted = false;
    };
  }, [isOnboardingComplete]);

  // 2. Handle Translate button click
  const handleTranslate = async () => {
    if (!isOnboardingComplete || translating) return;

    setTranslating(true);
    setError(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setError(data?.error || "Failed to generate AI skill translation.");
        return;
      }

      if (data?.success && data?.translation) {
        setTranslation(data.translation);
        setCached(Boolean(data.cached));
      } else {
        setError("Invalid response received from translation service.");
      }
    } catch {
      setError("Network error during translation. Please check your connection.");
    } finally {
      setTranslating(false);
    }
  };

  // State A: Onboarding is incomplete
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
              <BrainCircuit size={20} style={{ color: "#747B73" }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold" style={{ color: "#344536" }}>
                  AI Military Skill Translation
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
                Complete your veteran profile to document your service background, occupational
                specialties, and core responsibilities. This activates our AI model to map your
                military duties into corporate civilian competencies.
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

  // State B: Initial loading
  if (loading) {
    return (
      <div
        className="bg-white rounded-2xl p-8 border shadow-xs flex flex-col items-center justify-center text-center space-y-3"
        style={{ borderColor: "#E8EAE6" }}
      >
        <Loader2 className="animate-spin" size={24} style={{ color: "#4B6043" }} />
        <p className="text-xs font-medium" style={{ color: "#747B73" }}>
          Checking for saved skill translations...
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
              <BrainCircuit size={18} style={{ color: "#344536" }} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: "#344536" }}>
                AI Skill Translation Engine
              </h2>
              <p className="text-xs" style={{ color: "#747B73" }}>
                Powered by Google Gemini &bull; Verified against your documented service records
              </p>
            </div>
          </div>
        </div>

        {/* Translation action button */}
        <div className="flex flex-col sm:items-end gap-1.5">
          <div className="flex items-center gap-2">
            {translation && (
              <div className="hidden md:flex items-center gap-2 mr-2">
                {cached ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ backgroundColor: "#EDF1EA", color: "#344536" }}
                  >
                    <Database size={11} className="text-[#4B6043]" />
                    Cached Analysis
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ backgroundColor: "#F5F6F3", color: "#344536" }}
                  >
                    <Sparkles size={11} className="text-[#4B6043]" />
                    Newly Generated
                  </span>
                )}
              </div>
            )}

            <button
              onClick={handleTranslate}
              disabled={translating}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              style={{ backgroundColor: translation ? "#344536" : "#4B6043" }}
            >
              {translating ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Analyzing Military Experience...</span>
                </>
              ) : translation ? (
                <>
                  <RefreshCw size={13} />
                  <span>Re-analyze Profile</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Translate My Military Experience</span>
                </>
              )}
            </button>
          </div>

          {translation && (
            <p className="text-[11px] text-[#747B73] text-left sm:text-right max-w-xs sm:max-w-md">
              Update your experience details in your profile to generate a new analysis. Unchanged profiles use the saved translation.
            </p>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="rounded-xl p-4 border flex items-start gap-3 bg-red-50 border-red-200 text-red-900 text-xs shadow-xs"
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold text-red-950 mb-0.5">Translation Request Error</p>
            <p className="leading-relaxed">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-600 hover:text-red-800 text-[11px] font-semibold ml-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Empty State: No translation generated yet */}
      {!translation && !translating && (
        <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center bg-[#EDF1EA] space-y-3">
          <div
            className="h-12 w-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: "#EDF1EA" }}
          >
            <Sparkles size={20} style={{ color: "#4B6043" }} />
          </div>
          <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
            Ready to Translate Your Experience
          </h3>
          <p className="text-xs leading-relaxed max-w-lg mx-auto" style={{ color: "#747B73" }}>
            Click &ldquo;Translate My Military Experience&rdquo; to process your service
            responsibilities through our AI model. We will identify up to 8 corporate civilian
            skills supported by direct verbatim evidence from your background.
          </p>
        </div>
      )}

      {/* Translating active skeleton / progress */}
      {translating && (
        <div className="rounded-xl border border-gray-100 p-8 text-center bg-[#EDF1EA] space-y-3 animate-pulse">
          <Loader2 className="animate-spin mx-auto text-[#4B6043]" size={28} />
          <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
            AI Translation In Progress
          </h3>
          <p className="text-xs text-[#747B73] max-w-md mx-auto">
            Extracting transferable leadership, operations, and technical competencies from your
            documented responsibilities...
          </p>
        </div>
      )}

      {/* Insufficient Evidence State */}
      {translation && translation.status === "insufficient" && !translating && (
        <div
          role="status"
          className="rounded-xl p-5 border shadow-xs space-y-4"
          style={{
            backgroundColor: "#F5F6F3",
            borderColor: "#D6DCD2",
            color: "#344536",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="shrink-0 mt-0.5 text-[#4B6043]" />
            <div className="space-y-1.5 text-xs">
              <p className="font-bold text-sm text-[#344536]">
                Additional Service Detail Required
              </p>
              <p className="leading-relaxed font-medium">{translation.summary}</p>
              <p className="text-[#344536] leading-relaxed pt-1">
                Our model needs more descriptive responsibilities to accurately map transferable
                civilian skills without inventing experience. Please enrich your profile with
                operational duties, equipment types, leadership scope, or daily workflows.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/onboarding?edit=true"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95"
              style={{ backgroundColor: "#344536" }}
            >
              <FileEdit size={13} />
              <span>Edit Onboarding Responsibilities</span>
            </Link>
            <button
              onClick={handleTranslate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#B8C4B0] bg-white text-[#344536] hover:bg-[#F5F6F3] cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Retry Translation</span>
            </button>
          </div>
        </div>
      )}

      {/* Sufficient State: Executive Summary and Skills Grid */}
      {translation && translation.status === "sufficient" && !translating && (
        <div className="space-y-6">
          {/* Executive Summary Box */}
          <div
            className="rounded-xl p-5 border shadow-xs bg-[#FAFAF7]"
            style={{
              borderColor: "#E8EAE6",
              borderLeftWidth: "4px",
              borderLeftColor: "#4B6043",
            }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <CheckCircle2 size={16} className="text-[#4B6043]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#344536]">
                Executive Competency Summary
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#252A25]">
              {translation.summary}
            </p>
          </div>

          {/* Skills Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "#344536" }}
              >
                Mapped Civilian Skills ({translation.skills.length})
              </h3>
              <span className="text-[11px] text-[#747B73]">
                All skills backed by documented military duties
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {translation.skills.map((skill, index) => (
                <div
                  key={`${skill.civilian_skill}-${index}`}
                  className="bg-white rounded-xl p-4 sm:p-5 border flex flex-col justify-between transition-shadow hover:shadow-sm"
                  style={{ borderColor: "#E8EAE6" }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                        style={{ backgroundColor: "#EDF1EA", color: "#344536" }}
                      >
                        {skill.category}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold" style={{ color: "#344536" }}>
                      {skill.civilian_skill}
                    </h4>

                    <p className="text-xs leading-relaxed" style={{ color: "#747B73" }}>
                      {skill.description}
                    </p>
                  </div>

                  {/* Evidence quote citation */}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-start gap-2 bg-[#EDF1EA] -mx-4 -mb-4 sm:-mx-5 sm:-mb-5 p-3 rounded-b-xl border-t">
                    <Quote size={13} className="shrink-0 mt-0.5 text-[#4B6043]" />
                    <div className="text-[11px] leading-snug">
                      <span className="text-gray-400 font-medium mr-1">Evidence quote:</span>
                      <span className="text-gray-700 italic">&ldquo;{skill.evidence_quote}&rdquo;</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
