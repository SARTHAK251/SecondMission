import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  onboardingDraftSchema,
  onboardingSubmissionSchema,
} from "@/lib/validations/onboarding";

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

    const isFinalSubmission = (rawBody as Record<string, unknown>)
      .onboarding_completed === true;

    // 3. Validate data server-side using Zod based on the requested save state
    let validatedData:
      | ReturnType<typeof onboardingSubmissionSchema.parse>
      | ReturnType<typeof onboardingDraftSchema.parse>;

    if (isFinalSubmission) {
      const parseResult = onboardingSubmissionSchema.safeParse(rawBody);
      if (!parseResult.success) {
        return NextResponse.json(
          {
            error: "Validation failed. Please complete all required fields.",
            details: parseResult.error.flatten(),
          },
          { status: 400 }
        );
      }
      validatedData = parseResult.data;
    } else {
      const parseResult = onboardingDraftSchema.safeParse(rawBody);
      if (!parseResult.success) {
        return NextResponse.json(
          {
            error: "Draft validation failed.",
            details: parseResult.error.flatten(),
          },
          { status: 400 }
        );
      }
      validatedData = parseResult.data;
    }

    // 4. Build upsert payload using the verified user.id (NEVER trust browser-supplied userId)
    const payload = {
      user_id: user.id,
      full_name: validatedData.full_name,
      phone: validatedData.phone,
      location: validatedData.location,
      years_of_service: validatedData.years_of_service,
      service_category: validatedData.service_category,
      responsibilities: validatedData.responsibilities,
      highest_qualification: validatedData.highest_qualification,
      certifications: validatedData.certifications,
      preferred_industries: validatedData.preferred_industries,
      preferred_roles: validatedData.preferred_roles,
      preferred_location: validatedData.preferred_location,
      onboarding_completed: validatedData.onboarding_completed,
      updated_at: new Date().toISOString(),
    };

    // 5. Persist to existing public.veteran_profiles table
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
