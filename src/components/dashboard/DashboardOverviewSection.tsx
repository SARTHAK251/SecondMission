"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Loader2,
  Target,
} from "lucide-react";
import type { CareerMatch } from "@/types/career";
import type { JobListing, JobSearchResponse } from "@/types/job";
import type {
  CareerTransitionRoadmap,
} from "@/types/roadmap";
import {
  calculateRoadmapProgress,
  loadStoredTaskStatuses,
} from "@/lib/roadmap/progress";

interface CareerRecommendationsResponse {
  success: boolean;
  recommendations: CareerMatch[];
  error?: string;
}

interface SkillGapResponse {
  success: boolean;
  career: { id: string; title: string };
  analysis: { readiness_percentage: number };
  error?: string;
}

interface RoadmapResponse {
  success: boolean;
  career: { id: string; title: string };
  roadmap: CareerTransitionRoadmap;
  error?: string;
}

type LoadResult<T> =
  | { data: T; error: null }
  | { data: null; error: string };

interface DashboardOverviewSectionProps {
  isOnboardingComplete: boolean;
  onboardingJustCompleted: boolean;
  isEmailConfirmed: boolean;
  userEmail: string;
  userId: string;
  fullName: string;
  defaultRole: string;
  defaultLocation: string;
  initialCareerId?: string | null;
}

async function loadJson<T>(url: string, fallback: string): Promise<LoadResult<T>> {
  try {
    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    const data = (await response.json()) as T & { error?: string };

    if (!response.ok) {
      return {
        data: null,
        error: data?.error || `${fallback} (HTTP ${response.status})`,
      };
    }

    return { data, error: null };
  } catch {
    return { data: null, error: fallback };
  }
}

export default function DashboardOverviewSection({
  isOnboardingComplete,
  onboardingJustCompleted,
  isEmailConfirmed,
  userEmail,
  userId,
  fullName,
  defaultRole,
  defaultLocation,
  initialCareerId = null,
}: DashboardOverviewSectionProps) {
  const [recommendations, setRecommendations] = useState<CareerMatch[]>([]);
  const [recommendationError, setRecommendationError] = useState<string | null>(
    null
  );
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [jobWarnings, setJobWarnings] = useState<string[]>([]);
  const [jobError, setJobError] = useState<string | null>(null);
  const [skillGap, setSkillGap] = useState<SkillGapResponse | null>(null);
  const [skillGapError, setSkillGapError] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOnboardingComplete) return;

    let active = true;

    async function loadOverview() {
      setLoading(true);
      const jobParams = new URLSearchParams({
        query: defaultRole,
        location: defaultLocation,
        page: "1",
        limit: "3",
        sort: "recent",
      });

      const [careerResult, jobResult] = await Promise.all([
        loadJson<CareerRecommendationsResponse>(
          "/api/careers/recommend",
          "Unable to load career recommendations."
        ),
        loadJson<JobSearchResponse>(
          `/api/jobs?${jobParams.toString()}`,
          "Unable to load recently discovered jobs."
        ),
      ]);

      if (!active) return;

      const careerMatches =
        careerResult.data?.success &&
        Array.isArray(careerResult.data.recommendations)
          ? careerResult.data.recommendations
          : [];
      setRecommendations(careerMatches);
      setRecommendationError(
        careerResult.error ||
          (careerResult.data && !careerResult.data.success
            ? "Career recommendations are not available yet."
            : null)
      );

      setJobs(jobResult.data?.jobs || []);
      setJobWarnings(jobResult.data?.warnings || []);
      setJobError(jobResult.error);

      const careerId =
        initialCareerId || careerMatches[0]?.career.id || null;
      if (!careerId) {
        setSkillGap(null);
        setRoadmap(null);
        setLoading(false);
        return;
      }

      const encodedCareerId = encodeURIComponent(careerId);
      const [skillGapResult, roadmapResult] = await Promise.all([
        loadJson<SkillGapResponse>(
          `/api/careers/${encodedCareerId}/skill-gap`,
          "Unable to load skill readiness."
        ),
        loadJson<RoadmapResponse>(
          `/api/careers/${encodedCareerId}/roadmap`,
          "Unable to load roadmap progress."
        ),
      ]);

      if (!active) return;

      setSkillGap(skillGapResult.data);
      setSkillGapError(skillGapResult.error);
      setRoadmap(roadmapResult.data);
      setRoadmapError(roadmapResult.error);
      setLoading(false);
    }

    void loadOverview();
    return () => {
      active = false;
    };
  }, [
    defaultLocation,
    defaultRole,
    initialCareerId,
    isOnboardingComplete,
    userId,
  ]);

  const careerId =
    initialCareerId || recommendations[0]?.career.id || null;
  const selectedCareerTitle =
    skillGap?.career.title ||
    roadmap?.career.title ||
    recommendations.find((match) => match.career.id === careerId)?.career.title;
  const roadmapProgress = roadmap
    ? calculateRoadmapProgress(
        roadmap.roadmap.tasks,
        loadStoredTaskStatuses(userId, roadmap.career.id)
      )
    : null;
  const totalTasks = roadmapProgress?.totalTasks || 0;
  const completedTasks = roadmapProgress?.completedTasks || 0;
  const roadmapPercentage = roadmapProgress?.percentage || 0;

  if (!isOnboardingComplete) {
    return (
      <div className="space-y-4">
        {!isEmailConfirmed && (
          <div
            role="status"
            className="rounded-xl border bg-[#F5F6F3] p-4 text-xs leading-relaxed text-[#344536]"
            style={{ borderColor: "#D6DCD2" }}
          >
            Email verification is pending for <strong>{userEmail}</strong>. Please
            confirm your email to complete your account setup.
          </div>
        )}
        <div
          className="rounded-2xl border bg-white p-6 sm:p-8"
          style={{ borderColor: "#E8EAE6" }}
        >
          <h2 className="text-lg font-bold text-[#344536]">
            Complete your veteran profile
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#747B73]">
            Add your service background and career preferences to activate
            personalized recommendations, readiness analysis, roadmaps, and job
            matching.
          </p>
          <Link
            href="/onboarding"
            className="mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-white"
            style={{ backgroundColor: "#344536" }}
          >
            Complete Profile <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {onboardingJustCompleted && (
        <div
          role="status"
          className="rounded-xl border bg-[#EDF1EA] p-4 text-xs leading-relaxed text-[#344536]"
          style={{ borderColor: "#D6DCD2" }}
        >
          <p className="mb-1 flex items-center gap-2 text-sm font-bold">
            <CheckCircle2 size={16} className="text-[#4B6043]" />
            Mission onboarding complete
          </p>
          Your service background and career preferences have been saved securely
          to your profile.
        </div>
      )}
      {!isEmailConfirmed && (
        <div
          role="status"
          className="rounded-xl border bg-[#F5F6F3] p-4 text-xs leading-relaxed text-[#344536]"
          style={{ borderColor: "#D6DCD2" }}
        >
          Email verification is pending for <strong>{userEmail}</strong>. Please
          confirm your email to complete your account setup.
        </div>
      )}
      <section
        className="rounded-2xl p-6 sm:p-8 text-white"
        style={{ backgroundColor: "#344536" }}
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8C4B0]">
              Mission Control
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Welcome back, {fullName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#E8EAE6]">
              Review your career matches, skill readiness, roadmap activity, and
              recent job openings.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EDF1EA] px-3 py-1 text-[11px] font-semibold text-[#344536]">
              <CheckCircle2 size={13} />
              Profile complete
            </span>
          </div>
          <Link
            href="/dashboard/profile"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-[#747B73] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            View Profile <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <nav
        aria-label="Quick navigation"
        className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {[
          ["My Profile", "/dashboard/profile"],
          ["AI Skill Translation", "/dashboard/skill-translation"],
          [
            "Career Recommendations",
            careerId
              ? `/dashboard/careers?careerId=${encodeURIComponent(careerId)}`
              : "/dashboard/careers",
          ],
          [
            "Skill Gap Analysis",
            careerId
              ? `/dashboard/skill-gap?careerId=${encodeURIComponent(careerId)}`
              : "/dashboard/skill-gap",
          ],
          [
            "Transition Roadmap",
            careerId
              ? `/dashboard/roadmap?careerId=${encodeURIComponent(careerId)}`
              : "/dashboard/roadmap",
          ],
          ["Job Discovery", "/dashboard/jobs"],
        ].map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="inline-flex items-center justify-between rounded-xl border bg-white px-4 py-3 text-xs font-semibold text-[#344536] hover:bg-[#F5F6F3]"
            style={{ borderColor: "#E8EAE6" }}
          >
            {label} <ArrowRight size={14} />
          </Link>
        ))}
      </nav>

      {loading && (
        <div className="flex items-center gap-2 text-xs text-[#747B73]" role="status">
          <Loader2 size={15} className="animate-spin" />
          Loading your transition summaries…
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          className="rounded-xl border bg-white p-5 sm:p-6"
          style={{ borderColor: "#E8EAE6" }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#344536]">
              Recommended Careers
            </h2>
            <Link
              href={
                careerId
                  ? `/dashboard/careers?careerId=${encodeURIComponent(careerId)}`
                  : "/dashboard/careers"
              }
              className="text-xs font-semibold text-[#4B6043] hover:underline"
            >
              Explore all
            </Link>
          </div>
          {recommendationError ? (
            <p className="text-xs leading-relaxed text-[#747B73]" role="status">
              {recommendationError}{" "}
              <Link href="/dashboard/skill-translation" className="font-semibold underline">
                Review skill translation
              </Link>
              .
            </p>
          ) : recommendations.length ? (
            <ul className="space-y-3">
              {recommendations.slice(0, 3).map((match) => (
                <li
                  key={match.career.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-[#FAFAF7] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#344536]">
                      {match.career.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[#747B73]">
                      {match.match_tier}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#344536]">
                    {match.match_score}% match
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#747B73]">
              Career recommendations will appear when your skill translation is ready.
            </p>
          )}
        </section>

        <section
          className="rounded-xl border bg-white p-5 sm:p-6"
          style={{ borderColor: "#E8EAE6" }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Target size={16} className="text-[#4B6043]" />
              <h2 className="text-sm font-bold text-[#344536]">Skill Readiness</h2>
            </div>
            {careerId && (
              <Link
                href={`/dashboard/skill-gap?careerId=${encodeURIComponent(careerId)}`}
                className="text-xs font-semibold text-[#4B6043] hover:underline"
              >
                View analysis
              </Link>
            )}
          </div>
          {skillGap ? (
            <>
              <p className="text-xs text-[#747B73]">{skillGap.career.title}</p>
              <p className="mt-2 text-3xl font-bold text-[#344536]">
                {skillGap.analysis.readiness_percentage}%
              </p>
              <p className="mt-1 text-xs text-[#747B73]">Career readiness</p>
            </>
          ) : (
            <p className="text-xs leading-relaxed text-[#747B73]" role={skillGapError ? "status" : undefined}>
              {skillGapError ||
                (selectedCareerTitle
                  ? "Readiness analysis is not available yet."
                  : "Explore a recommended career to view its skill readiness.")}
            </p>
          )}
        </section>

        <section
          className="rounded-xl border bg-white p-5 sm:p-6"
          style={{ borderColor: "#E8EAE6" }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#4B6043]" />
              <h2 className="text-sm font-bold text-[#344536]">Roadmap Progress</h2>
            </div>
            {careerId && (
              <Link
                href={`/dashboard/roadmap?careerId=${encodeURIComponent(careerId)}`}
                className="text-xs font-semibold text-[#4B6043] hover:underline"
              >
                Open roadmap
              </Link>
            )}
          </div>
          {roadmap ? (
            <>
              <p className="text-xs text-[#747B73]">{roadmap.career.title}</p>
              <p className="mt-2 text-xl font-bold text-[#344536]">
                {completedTasks} / {totalTasks} tasks completed
              </p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#EDF1EA]"
                role="progressbar"
                aria-label="Roadmap task completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roadmapPercentage}
              >
                <div
                  className="h-full rounded-full bg-[#4B6043]"
                  style={{ width: `${roadmapPercentage}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-xs leading-relaxed text-[#747B73]" role={roadmapError ? "status" : undefined}>
              {roadmapError ||
                (selectedCareerTitle
                  ? "Roadmap progress is not available yet."
                  : "Choose a recommended career to generate its transition roadmap.")}
            </p>
          )}
        </section>

        <section
          className="rounded-xl border bg-white p-5 sm:p-6"
          style={{ borderColor: "#E8EAE6" }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Briefcase size={16} className="text-[#4B6043]" />
              <h2 className="text-sm font-bold text-[#344536]">Recent Jobs</h2>
            </div>
            <Link
              href="/dashboard/jobs"
              className="text-xs font-semibold text-[#4B6043] hover:underline"
            >
              Search jobs
            </Link>
          </div>
          {jobError ? (
            <p className="text-xs text-[#747B73]" role="status">{jobError}</p>
          ) : jobs.length ? (
            <>
              <ul className="space-y-3">
                {jobs.slice(0, 3).map((job) => (
                  <li key={`${job.provider}-${job.id}`}>
                    <a
                      href={job.original_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between gap-3 text-xs hover:underline"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-[#344536]">
                          {job.title}
                        </span>
                        <span className="mt-1 block truncate text-[#747B73]">
                          {job.company} · {job.location}
                        </span>
                      </span>
                      {typeof job.match?.score === "number" && (
                        <span className="shrink-0 font-semibold text-[#4B6043]">
                          {job.match.score}% match
                        </span>
                      )}
                    </a>
                    <a
                      href={job.attribution.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-[10px] text-[#747B73] hover:underline"
                    >
                      {job.attribution.text}
                    </a>
                  </li>
                ))}
              </ul>
              {jobWarnings.length > 0 && (
                <p className="mt-3 text-[11px] text-[#747B73]">{jobWarnings[0]}</p>
              )}
            </>
          ) : (
            <p className="text-xs text-[#747B73]">
              No recent listings found for {defaultRole} in {defaultLocation}.
              {jobWarnings[0] ? ` ${jobWarnings[0]}` : ""}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
