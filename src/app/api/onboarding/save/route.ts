import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  onboardingDraftSchema,
  onboardingSubmissionSchema,
} from "@/lib/validations/onboarding";

const PROFILE_FIELDS = [
  "full_name",
  "phone",
  "location",
  "years_of_service",
  "service_category",
  "rank_level",
  "military_role_title",
  "responsibilities",
  "highest_qualification",
  "certifications",
  "preferred_industries",
  "preferred_roles",
  "preferred_location",
] as const;

function hasMeaningfulContent(val: unknown): boolean {
  if (val === undefined || val === null) return false;
  if (typeof val === "string") return val.trim().length > 0;
  if (typeof val === "number") return !isNaN(val);
  if (Array.isArray(val)) return val.length > 0;
  return false;
}

function hasAnyDraftContent(raw: Record<string, unknown>): boolean {
  return PROFILE_FIELDS.some((field) => hasMeaningfulContent(raw[field]));
}

export async function POST(request: Request) {
  try {
    // 1. Authenticate user server-side using Supabase session cookie
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to save onboarding progress." },
        { status: 401 }
      );
    }

    // 2. Parse request body
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { error: "Request payload must be an object." },
        { status: 400 }
      );
    }

    const rawObj = rawBody as Record<string, unknown>;
    const isFinalSubmission = rawObj.onboarding_completed === true;

    // 3. Fetch existing profile from database to verify completion status and support partial updates
    const { data: existingProfile, error: fetchError } = await supabase
      .from("veteran_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) {
      console.error("Error fetching existing veteran profile:", fetchError);
      return NextResponse.json(
        { error: "Database error while verifying profile status." },
        { status: 500 }
      );
    }

    const isAlreadyCompleted = existingProfile?.onboarding_completed === true;

    // 4. Reject empty draft requests (must provide at least one meaningful profile field)
    if (!isFinalSubmission && !hasAnyDraftContent(rawObj)) {
      return NextResponse.json(
        { error: "Cannot save an empty draft. Please provide at least one profile field." },
        { status: 400 }
      );
    }

    // 5. Validate data and determine completion status server-side
    // Server-side authority: Never trust client-supplied boolean alone to complete onboarding
    let payload: Record<string, unknown>;

    if (isFinalSubmission) {
      const parseResult = onboardingSubmissionSchema.safeParse(rawObj);
      if (!parseResult.success) {
        return NextResponse.json(
          {
            error: "Validation failed. Please complete all required fields.",
            details: parseResult.error.flatten(),
          },
          { status: 400 }
        );
      }

      const validatedData = parseResult.data;
      payload = {
        user_id: user.id,
        full_name: validatedData.full_name,
        phone: validatedData.phone || "",
        location: validatedData.location,
        years_of_service: validatedData.years_of_service,
        service_category: validatedData.service_category,
        rank_level: validatedData.rank_level || null,
        military_role_title: validatedData.military_role_title || null,
        responsibilities: validatedData.responsibilities,
        highest_qualification: validatedData.highest_qualification,
        certifications: validatedData.certifications,
        preferred_industries: validatedData.preferred_industries,
        preferred_roles: validatedData.preferred_roles,
        preferred_location: validatedData.preferred_location,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      };
    } else {
      const parseResult = onboardingDraftSchema.safeParse(rawObj);
      if (!parseResult.success) {
        return NextResponse.json(
          {
            error: "Draft validation failed.",
            details: parseResult.error.flatten(),
          },
          { status: 400 }
        );
      }

      const validatedData = parseResult.data;

      // Helper: if the field was provided in rawObj, use validated value;
      // if omitted in rawObj, preserve existingProfile value (or default fallback if no existing profile)
      const resolveField = <T>(
        field: (typeof PROFILE_FIELDS)[number],
        validatedVal: T | undefined,
        existingVal: T | undefined,
        fallback: T
      ): T => {
        if (rawObj[field] !== undefined) {
          return validatedVal !== undefined ? validatedVal : fallback;
        }
        return existingVal !== undefined && existingVal !== null ? existingVal : fallback;
      };

      // Completed status rule:
      // Preserves existingProfile.onboarding_completed (editing completed profile stays true).
      // Incomplete profiles remain false (cannot be completed via draft).
      const finalCompletedStatus = isAlreadyCompleted;

      payload = {
        user_id: user.id,
        full_name: resolveField("full_name", validatedData.full_name, existingProfile?.full_name, ""),
        phone: resolveField("phone", validatedData.phone, existingProfile?.phone, ""),
        location: resolveField("location", validatedData.location, existingProfile?.location, ""),
        years_of_service: resolveField("years_of_service", validatedData.years_of_service, existingProfile?.years_of_service, 0),
        service_category: resolveField("service_category", validatedData.service_category, existingProfile?.service_category, ""),
        rank_level: resolveField("rank_level", validatedData.rank_level, existingProfile?.rank_level, null),
        military_role_title: resolveField("military_role_title", validatedData.military_role_title, existingProfile?.military_role_title, null),
        responsibilities: resolveField("responsibilities", validatedData.responsibilities, existingProfile?.responsibilities, ""),
        highest_qualification: resolveField("highest_qualification", validatedData.highest_qualification, existingProfile?.highest_qualification, ""),
        certifications: resolveField("certifications", validatedData.certifications, existingProfile?.certifications, []),
        preferred_industries: resolveField("preferred_industries", validatedData.preferred_industries, existingProfile?.preferred_industries, []),
        preferred_roles: resolveField("preferred_roles", validatedData.preferred_roles, existingProfile?.preferred_roles, []),
        preferred_location: resolveField("preferred_location", validatedData.preferred_location, existingProfile?.preferred_location, ""),
        onboarding_completed: finalCompletedStatus,
        updated_at: new Date().toISOString(),
      };
    }

    // 6. Persist to existing public.veteran_profiles table
    const { data: profile, error: dbError } = await supabase
      .from("veteran_profiles")
      .upsert(payload, { onConflict: "user_id" })
      .select()
      .maybeSingle();

    if (dbError) {
      console.error("Error saving veteran_profile to Supabase:", dbError);
      return NextResponse.json(
        { error: dbError.message || "Failed to persist profile to database." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: isFinalSubmission
        ? "Onboarding completed successfully."
        : "Progress saved successfully.",
      profile,
    });
  } catch (error: unknown) {
    console.error("Unexpected error in /api/onboarding/save:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected server error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
