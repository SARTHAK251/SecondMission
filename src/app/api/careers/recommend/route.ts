import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { translationResponseSchema } from "@/lib/validations/translation";
import { matchCareers } from "@/lib/matching/careerMatcher";
import type { VeteranMatchingProfile } from "@/types/career";

const NO_CACHE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

/**
 * GET /api/careers/recommend
 *
 * Secure server-side career recommendation endpoint:
 * 1. Authenticates session via Supabase server client (returns 401 if unauthenticated).
 * 2. Fetches user's veteran profile strictly scoped by user.id (returns 404/400 if missing/incomplete).
 * 3. Fetches user's latest active skill translation from skill_translations scoped by user.id.
 * 4. Validates active translation (edited_result || result) against translationResponseSchema.
 * 5. Runs the deterministic matchCareers engine.
 * 6. Returns sanitized recommendations with private/no-store cache headers.
 */
export async function GET() {
  try {
    // 1. Authenticate user server-side
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to view career recommendations." },
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    // 2. Fetch authenticated user's veteran profile
    const { data: profile, error: profileError } = await supabase
      .from("veteran_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Veteran profile not found. Please complete onboarding first." },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    // 3. Require completed onboarding
    if (!profile.onboarding_completed) {
      return NextResponse.json(
        {
          error:
            "Onboarding profile is incomplete. Please complete all onboarding steps before accessing career recommendations.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 4. Fetch the latest active skill translation record scoped to user.id
    const { data: translationRecord, error: translationError } = await supabase
      .from("skill_translations")
      .select("id, result, edited_result, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (translationError || !translationRecord) {
      return NextResponse.json(
        {
          error:
            "No active skill translation found. Please complete AI skill translation to unlock personalized career recommendations.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 5. Validate the active translation using the strict Zod schema
    const rawTranslation =
      translationRecord.edited_result || translationRecord.result;
    const parseResult = translationResponseSchema.safeParse(rawTranslation);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error:
            "Active skill translation record is invalid or outdated. Please re-analyze your profile in the skill translation section.",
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
            "Your military responsibilities lacked sufficient detail for civilian skill mapping. Please enrich your profile responsibilities to unlock career recommendations.",
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    // 7. Prepare matching profile parameters (only non-sensitive operational criteria)
    const matchingProfile: VeteranMatchingProfile = {
      years_of_service: Number(profile.years_of_service) || 0,
      service_category: profile.service_category || "",
      highest_qualification: profile.highest_qualification || "",
      certifications: Array.isArray(profile.certifications)
        ? profile.certifications
        : [],
      preferred_industries: Array.isArray(profile.preferred_industries)
        ? profile.preferred_industries
        : [],
      preferred_roles: Array.isArray(profile.preferred_roles)
        ? profile.preferred_roles
        : [],
      responsibilities: profile.responsibilities || "",
    };

    // 8. Run pure deterministic career matcher
    const recommendations = matchCareers(
      validatedTranslation,
      matchingProfile
    );

    // 9. Return recommendations with private/no-store headers
    return NextResponse.json(
      {
        success: true,
        recommendations,
        count: recommendations.length,
      },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred while generating career recommendations.",
      },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
