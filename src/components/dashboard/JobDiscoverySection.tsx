"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  RefreshCw,
  Loader2,
  AlertTriangle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lock,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import type { JobListing, JobSearchResponse, JobProvider } from "@/types/job";
import { getJobActionLabel } from "@/lib/jobs/utils";

interface JobDiscoverySectionProps {
  isOnboardingComplete: boolean;
  defaultRole?: string;
  defaultLocation?: string;
}

export default function JobDiscoverySection({
  isOnboardingComplete,
  defaultRole = "Operations Manager",
  defaultLocation = "India",
}: JobDiscoverySectionProps) {
  // Search inputs
  const [query, setQuery] = useState<string>(defaultRole);
  const [location, setLocation] = useState<string>(defaultLocation);
  const [provider, setProvider] = useState<"all" | "jooble" | "adzuna">("all");
  const [sort, setSort] = useState<"match" | "recent">("match");
  const [page, setPage] = useState<number>(1);
  const limit = 10;

  // Search results & states
  const [jobResponse, setJobResponse] = useState<JobSearchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchedQuery, setSearchedQuery] = useState<string>(defaultRole);
  const [expandedJobs, setExpandedJobs] = useState<Set<string>>(new Set());

  const isInitialMount = useRef(true);

  // Toggle skill alignment breakdown
  const toggleJobExpand = (jobId: string) => {
    setExpandedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  };

  // Fetch jobs from server endpoint GET /api/jobs
  const fetchJobs = useCallback(
    async (
      targetQuery: string,
      targetLocation: string,
      targetProvider: "all" | "jooble" | "adzuna",
      targetPage: number,
      targetSort: "match" | "recent" = "match"
    ) => {
      if (!isOnboardingComplete) return;

      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (targetQuery.trim()) params.set("query", targetQuery.trim());
      if (targetLocation.trim()) params.set("location", targetLocation.trim());
      if (targetProvider !== "all") params.set("provider", targetProvider);
      params.set("page", String(targetPage));
      params.set("limit", String(limit));
      params.set("sort", targetSort);

      try {
        const res = await fetch(`/api/jobs?${params.toString()}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          setError(data?.error || "Failed to load job listings.");
          setJobResponse(null);
          return;
        }

        if (data?.success !== undefined) {
          setJobResponse(data);
          setSearchedQuery(targetQuery);
        } else {
          setError("Invalid response format received from job service.");
          setJobResponse(null);
        }
      } catch {
        setError("Network error connecting to the job discovery service.");
        setJobResponse(null);
      } finally {
        setLoading(false);
      }
    },
    [isOnboardingComplete, limit]
  );

  // Initial fetch on mount
  useEffect(() => {
    if (isOnboardingComplete && isInitialMount.current) {
      isInitialMount.current = false;
      fetchJobs(defaultRole, defaultLocation, "all", 1, "match");
    }
  }, [isOnboardingComplete, defaultRole, defaultLocation, fetchJobs]);

  // Form submit handler
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs(query, location, provider, 1, sort);
  };

  // Sort change handler
  const handleSortChange = (newSort: "match" | "recent") => {
    setSort(newSort);
    setPage(1);
    fetchJobs(query, location, provider, 1, newSort);
  };

  // Reset filters handler
  const handleClearFilters = () => {
    setQuery(defaultRole);
    setLocation(defaultLocation);
    setProvider("all");
    setSort("match");
    setPage(1);
    fetchJobs(defaultRole, defaultLocation, "all", 1, "match");
  };

  // Pagination navigation
  const handlePageChange = (newPage: number) => {
    if (newPage < 1) return;
    setPage(newPage);
    fetchJobs(query, location, provider, newPage, sort);

    // Scroll to top of section
    const el = document.getElementById("job-discovery-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Date formatter
  const formatDate = (isoString?: string | null) => {
    if (!isoString) return null;
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return null;
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return null;
    }
  };

  // --------------------------------------------------------------------------
  // STATE A: Incomplete Onboarding
  // --------------------------------------------------------------------------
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
              <Briefcase size={20} style={{ color: "#747B73" }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold" style={{ color: "#344536" }}>
                  Civilian Job Discovery
                </h2>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: "#FAFAF7", color: "#747B73" }}
                >
                  <Lock size={10} />
                  Locked
                </span>
              </div>
              <p
                className="text-xs leading-relaxed max-w-2xl"
                style={{ color: "#747B73" }}
              >
                Complete your veteran profile to activate verified job searches. We aggregate
                live opportunities across multiple corporate job engines based on your target
                roles and geographic preferences.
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

  const jobs = jobResponse?.jobs || [];
  const totalCount = jobResponse?.total_count || 0;
  const warnings = jobResponse?.warnings || [];
  const providersStatus = jobResponse?.providers;

  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const hasNextPage = page < totalPages && jobs.length === limit;
  const hasPrevPage = page > 1;

  return (
    <div
      className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs space-y-6"
      style={{ borderColor: "#E8EAE6" }}
    >
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div
              className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: "#FAFAF7" }}
            >
              <Briefcase size={18} style={{ color: "#344536" }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#344536]">
                Civilian Job Discovery
              </h2>
              <p className="text-xs text-[#747B73]">
                Live verified corporate vacancies aggregated across Jooble and Adzuna in India. Job listings open securely on partner portals in a new tab.
              </p>
            </div>
          </div>
        </div>

        {/* Provider Status Pills */}
        <div className="flex items-center gap-2 shrink-0 text-[11px]">
          <span
            className={`px-2.5 py-1 rounded-md font-semibold border flex items-center gap-1.5 ${
              providersStatus?.adzuna?.status === "error"
                ? "bg-[#F5F6F3] text-[#344536] border-[#D6DCD2]"
                : "bg-[#FAFAF7] text-[#344536] border-gray-200"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                providersStatus?.adzuna?.status === "error" ? "bg-[#87977A]" : "bg-[#4B6043]"
              }`}
            />
            <span>Adzuna</span>
          </span>

          <span
            className={`px-2.5 py-1 rounded-md font-semibold border flex items-center gap-1.5 ${
              providersStatus?.jooble?.status === "error"
                ? "bg-[#F5F6F3] text-[#344536] border-[#D6DCD2]"
                : "bg-[#FAFAF7] text-[#344536] border-gray-200"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                providersStatus?.jooble?.status === "error" ? "bg-[#87977A]" : "bg-[#4B6043]"
              }`}
            />
            <span>Jooble</span>
          </span>
        </div>
      </div>

      {/* Search & Filters Controls Form */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Query input */}
          <div className="sm:col-span-4 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={15} />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, keywords, or skills..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-[#344536] focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400 shadow-2xs"
            />
          </div>

          {/* Location input */}
          <div className="sm:col-span-3 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <MapPin size={15} />
            </div>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State, or India..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-[#344536] focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400 shadow-2xs"
            />
          </div>

          {/* Provider selector */}
          <div className="sm:col-span-2">
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as "all" | "jooble" | "adzuna")}
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-[#344536] focus:border-transparent bg-white text-gray-900 shadow-2xs"
            >
              <option value="all">All Providers</option>
              <option value="adzuna">Adzuna Only</option>
              <option value="jooble">Jooble Only</option>
            </select>
          </div>

          {/* Sort selector */}
          <div className="sm:col-span-3">
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as "match" | "recent")}
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-[#344536] focus:border-transparent bg-white text-gray-900 shadow-2xs font-medium"
            >
              <option value="match">Sort: Best Match</option>
              <option value="recent">Sort: Recently Updated</option>
            </select>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex items-center justify-between pt-1">
          <div className="text-[11px] text-[#747B73]">
            {totalCount > 0 && !loading && (
              <span>
                Found <strong className="text-[#344536]">{totalCount.toLocaleString()}</strong> vacancies for &ldquo;{searchedQuery}&rdquo;
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#747B73] hover:text-[#344536] hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-95 shadow-xs cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: "#344536" }}
            >
              {loading ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Search size={13} />
              )}
              <span>Search Jobs</span>
            </button>
          </div>
        </div>
      </form>

      {/* Translation Pending Banner */}
      {jobResponse && jobResponse.has_translation === false && (
        <div
          role="status"
          className="rounded-xl p-3.5 border flex items-start justify-between gap-3 bg-[#EDF1EA] border-[#D6DCD2] text-[#344536] text-xs shadow-2xs"
        >
          <div className="flex items-start gap-2.5">
            <Sparkles size={16} className="shrink-0 mt-0.5 text-[#4B6043]" />
            <div className="space-y-0.5">
              <p className="font-semibold text-[#344536]">Unlock Profile-Alignment Matching</p>
              <p className="text-[#344536] leading-relaxed">
                Translate your military competencies into civilian skills to see personalized alignment percentages, demonstrated skill overlays, and growth areas on every job opening.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/skill-translation"
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#344536] hover:opacity-95 shrink-0"
          >
            Translate Skills
          </Link>
        </div>
      )}

      {/* Warnings Banner (Provider notices without breaking other results) */}
      {warnings.length > 0 && (
        <div
          role="status"
          className="rounded-xl p-3.5 border flex items-start gap-2.5 bg-[#F5F6F3] border-[#D6DCD2] text-[#344536] text-xs shadow-2xs"
        >
          <AlertTriangle size={16} className="shrink-0 mt-0.5 text-[#4B6043]" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#344536]">Provider Notice</p>
            {warnings.map((w, idx) => (
              <p key={idx} className="leading-relaxed">
                {w}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div
          role="alert"
          className="rounded-xl p-4 border flex items-start justify-between gap-3 bg-red-50 border-red-200 text-red-900 text-xs shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-600" />
            <div className="space-y-1">
              <p className="font-semibold text-red-950">Job Search Error</p>
              <p className="leading-relaxed">{error}</p>
            </div>
          </div>
          <button
            onClick={() => fetchJobs(query, location, provider, page)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-white border border-red-200 text-red-900 hover:bg-red-50 shrink-0 cursor-pointer"
          >
            <RefreshCw size={12} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="animate-spin" size={24} style={{ color: "#4B6043" }} />
          <p className="text-xs font-medium text-[#747B73]">
            Querying corporate job engines in India...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && jobs.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center bg-[#EDF1EA] space-y-3">
          <div
            className="h-12 w-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: "#EDF1EA" }}
          >
            <Search size={20} style={{ color: "#4B6043" }} />
          </div>
          <h3 className="text-sm font-bold text-[#344536]">
            No Vacancies Found
          </h3>
          <p className="text-xs leading-relaxed max-w-md mx-auto text-[#747B73]">
            We could not find active jobs matching &ldquo;{searchedQuery}&rdquo; in {location}.
            Try searching for broader role titles (e.g., &ldquo;Operations&rdquo; or &ldquo;Logistics&rdquo;) or setting the provider filter to &ldquo;All Providers&rdquo;.
          </p>
          <div className="pt-2">
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#344536] hover:opacity-95 cursor-pointer shadow-xs"
            >
              <RotateCcw size={12} />
              <span>Reset to Profile Defaults</span>
            </button>
          </div>
        </div>
      )}

      {/* Job Listings List */}
      {!loading && jobs.length > 0 && (
        <div className="space-y-4">
          <div className="space-y-3.5">
            {jobs.map((job: JobListing) => {
              const formattedDate = formatDate(job.updated_at);
              const isAdzuna = job.provider === "adzuna";
              const isExpanded = expandedJobs.has(job.id);

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-xl p-4 sm:p-5 border transition-all hover:shadow-xs space-y-3"
                  style={{ borderColor: "#E8EAE6" }}
                >
                  {/* Top Line: Title & Apply CTA */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#344536]">
                          {job.title}
                        </h3>

                        {/* Provider Tag */}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                            isAdzuna
                              ? "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]"
                              : "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]"
                          }`}
                        >
                          {isAdzuna ? "Adzuna" : "Jooble"}
                        </span>
                      </div>

                      {/* Company & Location Row */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#747B73]">
                        <span className="flex items-center gap-1 font-medium text-gray-800">
                          <Building2 size={13} className="shrink-0 text-gray-400" />
                          <span>{job.company}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={13} className="shrink-0 text-gray-400" />
                          <span>{job.location}</span>
                        </span>
                        {job.employment_type && (
                          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-medium">
                            {job.employment_type}
                          </span>
                        )}
                      </div>

                      {/* Match Score & Alignment Badge */}
                      {job.match && job.match.score > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                              job.match.score >= 75
                                ? "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]"
                                : job.match.score >= 50
                                ? "bg-[#EDF1EA] text-[#344536] border-[#D6DCD2]"
                                : job.match.score >= 25
                                ? "bg-[#F5F6F3] text-[#344536] border-[#D6DCD2]"
                                : "bg-gray-100 text-gray-700 border-gray-200"
                            }`}
                          >
                            <Sparkles
                              size={12}
                              className={
                                job.match.score >= 75
                                  ? "text-[#4B6043]"
                                  : job.match.score >= 50
                                  ? "text-[#4B6043]"
                                  : "text-[#4B6043]"
                              }
                            />
                            <span>{job.match.score}% Match</span>
                            <span className="font-semibold opacity-85 text-[11px]">
                              • {job.match.tier}
                            </span>
                          </span>

                          {job.match.confidence === "low" && (
                            <span className="text-[10px] text-gray-500 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded">
                              Limited Description
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* External Destination Action Button */}
                    <div className="shrink-0 pt-1 sm:pt-0">
                      <a
                        href={job.original_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-95 shadow-xs shrink-0"
                        style={{ backgroundColor: "#344536" }}
                      >
                        <span>{getJobActionLabel(job.provider)}</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>

                  {/* Description Snippet */}
                  {job.description_snippet && (
                    <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">
                      {job.description_snippet}
                    </p>
                  )}

                  {/* Jooble External Portal Notice & Cloudflare Block Fallback */}
                  {job.provider === "jooble" && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F5F6F3]/70 border border-[#D6DCD2]/80 text-[11px] text-[#344536] leading-relaxed">
                      <AlertTriangle size={13} className="shrink-0 mt-0.5 text-[#4B6043]" />
                      <div>
                        <span className="font-semibold text-[#344536]">External Link Notice: </span>
                        <span>
                          Opens this listing on Jooble. If Jooble&apos;s Cloudflare check displays &ldquo;Sorry, you have been blocked&rdquo;, open the link in a standard browser tab or search for &ldquo;{job.title}&rdquo; directly on{" "}
                        </span>
                        <a
                          href="https://jooble.org"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold underline text-[#344536] hover:text-[#344536]"
                        >
                          jooble.org
                        </a>.
                      </div>
                    </div>
                  )}

                  {/* Expandable Skill Alignment Details */}
                  {job.match && (
                    <div className="pt-0.5">
                      <button
                        type="button"
                        onClick={() => toggleJobExpand(job.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#344536] hover:underline cursor-pointer"
                      >
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        <span>
                          {isExpanded ? "Hide Skill Alignment Details" : "View Skill Alignment Details"}
                        </span>
                        <span className="text-[11px] text-[#747B73] font-normal">
                          ({job.match.matched_skills.length} demonstrated, {job.match.needs_assessment_skills.length} to assess)
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="mt-2.5 p-4 rounded-xl bg-[#FAFAF7] border border-gray-200 space-y-3 text-xs">
                          <p className="text-gray-800 leading-relaxed font-medium">
                            {job.match.summary}
                          </p>

                          {/* Demonstrated Skills */}
                          {job.match.matched_skills.length > 0 && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#344536] flex items-center gap-1.5">
                                <CheckCircle2 size={13} className="text-[#4B6043]" />
                                Demonstrated Skills ({job.match.matched_skills.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {job.match.requirements
                                  .filter((r) => r.classification === "demonstrated")
                                  .map((r, idx) => (
                                    <div
                                      key={idx}
                                      className="px-2.5 py-1 rounded-md bg-[#EDF1EA] border border-[#D6DCD2] text-[#344536] text-[11px]"
                                    >
                                      <span className="font-semibold">{r.requirement}</span>
                                      {r.evidence_quote && (
                                        <span className="block text-[10px] text-[#4B6043] italic mt-0.5">
                                          &ldquo;{r.evidence_quote}&rdquo;
                                        </span>
                                      )}
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Needs Assessment Skills */}
                          {job.match.needs_assessment_skills.length > 0 && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#344536] flex items-center gap-1.5">
                                <AlertCircle size={13} className="text-[#4B6043]" />
                                Needs Assessment ({job.match.needs_assessment_skills.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {job.match.requirements
                                  .filter((r) => r.classification === "needs_assessment")
                                  .map((r, idx) => (
                                    <div
                                      key={idx}
                                      className="px-2.5 py-1 rounded-md bg-[#F5F6F3] border border-[#D6DCD2] text-[#344536] text-[11px]"
                                    >
                                      <span className="font-semibold">{r.requirement}</span>
                                      <span className="block text-[10px] text-[#344536] mt-0.5">
                                        {r.explanation}
                                      </span>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Remaining Requirements (Not Yet Demonstrated) */}
                          {job.match.remaining_requirements.length > 0 && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                                <HelpCircle size={13} className="text-gray-500" />
                                Not Yet Demonstrated in Profile ({job.match.remaining_requirements.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {job.match.requirements
                                  .filter((r) => r.classification === "not_yet_demonstrated")
                                  .map((r, idx) => (
                                    <div
                                      key={idx}
                                      className="px-2.5 py-1 rounded-md bg-white border border-gray-200 text-gray-700 text-[11px]"
                                    >
                                      <span className="font-medium">{r.requirement}</span>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Mandatory Profile Alignment Disclaimer */}
                          <div className="pt-2 border-t border-gray-200/70 flex items-start gap-1.5 text-[10px] text-gray-500 leading-normal">
                            <Info size={12} className="shrink-0 mt-0.5 text-gray-400" />
                            <span>{job.match.disclaimer}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bottom Line: Salary, Date & Provider Attribution */}
                  <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Salary */}
                      {job.salary && (
                        <span className="font-bold text-[#344536] bg-[#FAFAF7] px-2 py-0.5 rounded border border-gray-200">
                          {job.salary}
                        </span>
                      )}

                      {/* Source */}
                      {job.source && (
                        <span className="text-gray-500">
                          Source: <strong className="text-gray-700">{job.source}</strong>
                        </span>
                      )}

                      {/* Date */}
                      {formattedDate && (
                        <span className="text-gray-400 flex items-center gap-1">
                          <Calendar size={11} />
                          <span>{formattedDate}</span>
                        </span>
                      )}
                    </div>

                    {/* Required Adzuna Attribution Badge & Link */}
                    {job.attribution?.requires_badge && (
                      <div className="flex items-center gap-1 text-[11px] text-[#747B73]">
                        <span>Powered by</span>
                        <a
                          href={job.attribution.url || "https://www.adzuna.com"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#344536] hover:underline inline-flex items-center gap-1"
                        >
                          <span>{job.attribution.text || "Jobs by Adzuna"}</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-[#747B73]">
              Page <strong className="text-[#344536]">{page}</strong> of <strong className="text-[#344536]">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={!hasPrevPage || loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#344536] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
              >
                <ChevronLeft size={13} />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={!hasNextPage || loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-[#344536] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
              >
                <span>Next</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
