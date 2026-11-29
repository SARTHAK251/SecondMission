import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { jobSearchQuerySchema, type JobSearchParams } from "@/types/job";
import { searchJobsAggregated, type AggregatorOptions } from "@/lib/jobs/jobAggregator";
import { matchJobListing, rankJobsByScore } from "@/lib/jobs/jobMatcher";
import { translationResponseSchema, type SkillItem } from "@/lib/validations/translation";

export const NO_CACHE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

/**
 * Core handler for GET /api/jobs
 * Accepts optional supabaseClient and aggregatorOptions for deterministic testing.
 */
export async function handleJobSearchRequest(
  request: Request,
  supabaseClientOverride?: any,
  aggregatorOptions?: AggregatorOptions
) {
  try {
    // 1. Authenticate user server-side
    const supabase = supabaseClientOverride ?? (await createClient());
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to access civilian job discovery." },
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    // 2. Fetch authenticated veteran's profile strictly scoped to user.id
    const { data: profile, error: profileError } = await supabase
      .from("veteran_profiles")
      .select("user_id, onboarding_completed, preferred_roles, preferred_industries, preferred_location")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Veteran profile not found. Please complete onboarding first." },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    if (!profile.onboarding_completed) {
      return NextResponse.json(
        {
          error:
            "Onboarding profile is incomplete. Please complete all onboarding steps before discovering jobs.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 3. Parse and validate incoming query parameters
    const url = new URL(request.url);
    const rawParams = {
      query: url.searchParams.get("query") || url.searchParams.get("what") || undefined,
      location: url.searchParams.get("location") || url.searchParams.get("where") || undefined,
      page: url.searchParams.get("page") || undefined,
      limit: url.searchParams.get("limit") || url.searchParams.get("results_per_page") || undefined,
      provider: url.searchParams.get("provider") || undefined,
      sort: url.searchParams.get("sort") || undefined,
    };

    const parseResult = jobSearchQuerySchema.safeParse(rawParams);
    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Invalid query parameters provided to job search.",
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const validated = parseResult.data;

    // 4. Sensible profile-based defaults (NEVER send name, phone, email, or military history)
    const defaultRole =
      Array.isArray(profile.preferred_roles) && profile.preferred_roles.length > 0
        ? profile.preferred_roles[0]
        : Array.isArray(profile.preferred_industries) && profile.preferred_industries.length > 0
        ? profile.preferred_industries[0]
        : "Operations Manager";

    const defaultLocation = profile.preferred_location || "India";

    const searchParams: JobSearchParams = {
      query: validated.query || defaultRole,
      location: validated.location || defaultLocation,
      page: validated.page,
      limit: validated.limit,
      provider: validated.provider,
      sort: validated.sort,
    };

    // 5. Fetch latest active skill translation record scoped to user.id (graceful fallback)
    let translationSkills: SkillItem[] | null = null;
    let hasTranslation = false;

    try {
      let transQuery = supabase
        .from("skill_translations")
        .select("id, result, edited_result, created_at")
        .eq("user_id", user.id);

      if (typeof (transQuery as any)?.order === "function") {
        transQuery = (transQuery as any).order("created_at", { ascending: false });
      }
      if (typeof (transQuery as any)?.limit === "function") {
        transQuery = (transQuery as any).limit(1);
      }

      const { data: translationRecord } = await transQuery.maybeSingle();

      if (translationRecord) {
        const rawTranslation =
          translationRecord.edited_result || translationRecord.result;
        const transParse = translationResponseSchema.safeParse(rawTranslation);
        if (transParse.success && transParse.data.status === "sufficient") {
          translationSkills = transParse.data.skills;
          hasTranslation = true;
        }
      }
    } catch {
      // Graceful fallback: job discovery works even if translation is absent or table unreadable
      translationSkills = null;
      hasTranslation = false;
    }

    // 6. Query external job adapters (Jooble + Adzuna) with partial-failure resilience
    const aggregatedResults = await searchJobsAggregated(searchParams, aggregatorOptions);

    // 7. Score and rank jobs using the deterministic matching engine
    const scoredJobs = aggregatedResults.jobs.map((job) => ({
      ...job,
      match: matchJobListing(job, translationSkills),
    }));

    const rankedJobs = rankJobsByScore(scoredJobs, validated.sort || "match");

    return NextResponse.json(
      {
        success: aggregatedResults.success,
        jobs: rankedJobs,
        total_count: aggregatedResults.total_count,
        page: aggregatedResults.page,
        limit: aggregatedResults.limit,
        query: searchParams.query,
        location: searchParams.location,
        sort: validated.sort || "match",
        has_translation: hasTranslation,
        providers: aggregatedResults.providers,
        warnings: aggregatedResults.warnings,
      },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while searching for civilian jobs." },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

/**
 * GET /api/jobs
 * Authenticated Job Discovery API route
 */
export async function GET(request: Request) {
  return handleJobSearchRequest(request);
}
