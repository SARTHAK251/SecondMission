import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CAREER_CATALOG } from "@/data/careerCatalog";
import { translationResponseSchema } from "@/lib/validations/translation";
import { analyzeSkillGap } from "@/lib/analysis/skillGapAnalyzer";

export const NO_CACHE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

/**
 * Core handler for GET /api/careers/[careerId]/skill-gap
 * Accepts an optional supabaseClient for deterministic testing and isolation verification.
 */
export async function handleSkillGapRequest(
  _request: Request,
  context: { params: Promise<{ careerId: string }> },
  supabaseClientOverride?: any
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
        { error: "Unauthorized. Please sign in to view skill gap analysis." },
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    // 2. Validate careerId against the curated catalogue
    const { careerId } = await context.params;
    const normalizedCareerId = decodeURIComponent(careerId || "").trim().toLowerCase();

    const targetCareer = CAREER_CATALOG.find(
      (c) => c.id.toLowerCase() === normalizedCareerId
    );

    if (!targetCareer) {
      return NextResponse.json(
        { error: "Career not found in catalogue." },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    // 3. Fetch authenticated user's veteran profile (strictly user.id scoped)
    const { data: profile, error: profileError } = await supabase
      .from("veteran_profiles")
      .select("user_id, onboarding_completed")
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
            "Onboarding profile is incomplete. Please complete all onboarding steps before accessing skill gap analysis.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 4. Fetch the latest active skill translation record scoped strictly to user.id
    const { data: translationRecord, error: translationError } = await supabase
      .from("skill_translations")
      .select("id, result, edited_result, created_at, user_id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (translationError || !translationRecord) {
      return NextResponse.json(
        {
          error:
            "No active skill translation found. Please complete AI skill translation to unlock skill gap analysis.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 5. Validate the active translation using strict Zod schema
    const rawTranslation =
      translationRecord.edited_result || translationRecord.result;
    const parseResult = translationResponseSchema.safeParse(rawTranslation);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error:
            "Active skill translation record is invalid or corrupted. Please re-run skill translation.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const validatedTranslation = parseResult.data;

    // 6. Ensure the translation has sufficient substance
    if (validatedTranslation.status !== "sufficient") {
      return NextResponse.json(
        {
          error:
            "Your translated skill profile has insufficient detail for skill gap analysis. Please enrich your profile responsibilities to complete translation.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 7. Execute pure deterministic skill gap analysis
    const analysis = analyzeSkillGap(validatedTranslation, targetCareer);

    // 8. Return structured response with private/no-store headers
    return NextResponse.json(
      {
        success: true,
        career: {
          id: targetCareer.id,
          title: targetCareer.title,
          industry: targetCareer.industry,
          seniority_level: targetCareer.seniority_level,
          summary: targetCareer.summary,
          min_education_rank: targetCareer.min_education_rank,
          preferred_certifications: targetCareer.preferred_certifications,
        },
        analysis,
        summary: analysis.summary,
        total_requirements: analysis.total_requirements,
        demonstrated_count: analysis.demonstrated_count,
        needs_assessment_count: analysis.needs_assessment_count,
        not_yet_demonstrated_count: analysis.not_yet_demonstrated_count,
        readiness_percentage: analysis.readiness_percentage,
        requirements: analysis.requirements,
      },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred while analyzing career skill gap.",
      },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

/**
 * GET /api/careers/[careerId]/skill-gap
 * Standard Next.js Route Handler
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ careerId: string }> }
) {
  return handleSkillGapRequest(request, context);
}
