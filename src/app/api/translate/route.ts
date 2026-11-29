import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  translateMilitarySkills,
  type SkillTranslationInput,
} from "@/lib/ai/translation";
import {
  translationResponseSchema,
  type TranslationResponse,
} from "@/lib/validations/translation";

const PROMPT_VERSION = "v1";
const SCHEMA_VERSION = "v1";

/**
 * Generates a deterministic SHA-256 hash from canonicalized relevant profile fields.
 * Explicitly excludes all personal identifiers and location fields.
 */
function computeInputHash(params: {
  responsibilities: string;
  years_of_service: number;
  service_category: string;
  highest_qualification: string;
  certifications: string[];
  military_role_title?: string | null;
  rank_level?: string | null;
  model: string;
}): string {
  const normalizedCertifications = [...params.certifications]
    .map((cert) => cert.trim().toLowerCase())
    .filter(Boolean)
    .sort();

  const canonicalPayload = {
    prompt_version: PROMPT_VERSION,
    schema_version: SCHEMA_VERSION,
    model: params.model.trim(),
    service_category: params.service_category.trim().toLowerCase(),
    years_of_service: params.years_of_service,
    highest_qualification: params.highest_qualification.trim().toLowerCase(),
    certifications: normalizedCertifications,
    military_role_title: (params.military_role_title || "").trim().toLowerCase(),
    rank_level: (params.rank_level || "").trim().toLowerCase(),
    responsibilities: params.responsibilities
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " "),
  };

  return createHash("sha256")
    .update(JSON.stringify(canonicalPayload))
    .digest("hex");
}

/**
 * POST /api/translate
 *
 * Secure server-side translation generation & caching endpoint:
 * 1. Authenticates session via Supabase server client (rejects any client-supplied user_id).
 * 2. Fetches verified veteran profile from database using authenticated user.id.
 * 3. Enforces profile completion (onboarding_completed === true) and meaningful responsibilities (>= 25 chars).
 * 4. Checks skill_translations cache using SHA-256 hash of canonicalized input.
 * 5. Calls Gemini translation service if no cache hit.
 * 6. Inserts the translation result using the server admin client, binding it strictly to user.id.
 */
export async function POST() {
  try {
    // 1. Authenticate user server-side
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to translate skills." },
        { status: 401 }
      );
    }

    // 2. Fetch authenticated user's own veteran profile
    const { data: profile, error: profileError } = await supabase
      .from("veteran_profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Veteran profile not found. Please complete onboarding first." },
        { status: 404 }
      );
    }

    if (!profile.onboarding_completed) {
      return NextResponse.json(
        {
          error:
            "Onboarding profile is incomplete. Please complete all onboarding steps before generating skill translations.",
        },
        { status: 400 }
      );
    }

    // 3. Validate profile data before invoking Gemini
    const responsibilities = (profile.responsibilities || "").trim();
    const serviceCategory = (profile.service_category || "").trim();
    const highestQualification = (profile.highest_qualification || "").trim();
    const yearsOfService = Number(profile.years_of_service) || 0;
    const certifications = Array.isArray(profile.certifications)
      ? profile.certifications
      : [];

    if (!responsibilities || responsibilities.length < 25) {
      return NextResponse.json(
        {
          error:
            "A minimum of 25 characters of core military responsibilities is required to generate civilian translations.",
        },
        { status: 400 }
      );
    }

    if (responsibilities.length > 4000) {
      return NextResponse.json(
        {
          error:
            "Military responsibilities exceed maximum allowed length of 4000 characters.",
        },
        { status: 400 }
      );
    }

    if (!serviceCategory) {
      return NextResponse.json(
        { error: "Primary service category is required to generate translations." },
        { status: 400 }
      );
    }

    if (serviceCategory.length > 60) {
      return NextResponse.json(
        { error: "Service category exceeds maximum allowed length of 60 characters." },
        { status: 400 }
      );
    }

    if (!highestQualification) {
      return NextResponse.json(
        { error: "Highest qualification is required to generate translations." },
        { status: 400 }
      );
    }

    if (highestQualification.length > 100) {
      return NextResponse.json(
        { error: "Highest qualification exceeds maximum allowed length of 100 characters." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(yearsOfService) ||
      yearsOfService < 0 ||
      yearsOfService > 60
    ) {
      return NextResponse.json(
        { error: "Years of service must be a valid finite number between 0 and 60." },
        { status: 400 }
      );
    }

    if (certifications.length > 20) {
      return NextResponse.json(
        { error: "Profile exceeds maximum limit of 20 certifications." },
        { status: 400 }
      );
    }

    for (const cert of certifications) {
      if (typeof cert !== "string" || cert.length > 100) {
        return NextResponse.json(
          { error: "Individual certification names cannot exceed 100 characters." },
          { status: 400 }
        );
      }
    }

    if (profile.military_role_title && profile.military_role_title.length > 100) {
      return NextResponse.json(
        { error: "Military role title cannot exceed 100 characters." },
        { status: 400 }
      );
    }

    if (profile.rank_level && profile.rank_level.length > 60) {
      return NextResponse.json(
        { error: "Rank level cannot exceed 60 characters." },
        { status: 400 }
      );
    }

    // 4. Generate input hash for deterministic caching
    const configuredModel =
      process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

    const inputHash = computeInputHash({
      responsibilities,
      years_of_service: yearsOfService,
      service_category: serviceCategory,
      highest_qualification: highestQualification,
      certifications,
      military_role_title: profile.military_role_title,
      rank_level: profile.rank_level,
      model: configuredModel,
    });

    // 5. Query cache for existing translation matching user_id and input_hash
    const { data: cachedRecord } = await supabase
      .from("skill_translations")
      .select("id, result, edited_result, created_at")
      .eq("user_id", user.id)
      .eq("input_hash", inputHash)
      .maybeSingle();

    if (cachedRecord?.result) {
      const activeTranslation =
        cachedRecord.edited_result || cachedRecord.result;
      const parseResult = translationResponseSchema.safeParse(activeTranslation);

      if (parseResult.success) {
        return NextResponse.json({
          success: true,
          cached: true,
          translation: parseResult.data,
        });
      }
    }

    // 6. Invoke Gemini translation service with strictly sanitized parameters
    const translationInput: SkillTranslationInput = {
      responsibilities,
      years_of_service: yearsOfService,
      service_category: serviceCategory,
      highest_qualification: highestQualification,
      certifications,
      military_role_title: profile.military_role_title || undefined,
      rank_level: profile.rank_level || undefined,
    };

    let translationResult: TranslationResponse;
    try {
      translationResult = await translateMilitarySkills(translationInput);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to generate AI skill translation. Please try again.";
      return NextResponse.json({ error: message }, { status: 500 });
    }

    // 7. Insert the generated translation into skill_translations using admin client
    const admin = createAdminClient();

    const { error: insertError } = await admin
      .from("skill_translations")
      .insert({
        user_id: user.id,
        input_hash: inputHash,
        result: translationResult,
      });

    if (insertError) {
      // Safe resolution: handle unique constraint conflict if a concurrent insert succeeded
      if (insertError.code === "23505" || insertError.message?.includes("unique")) {
        const { data: existingRecord } = await admin
          .from("skill_translations")
          .select("id, result, edited_result, created_at")
          .eq("user_id", user.id)
          .eq("input_hash", inputHash)
          .maybeSingle();

        if (existingRecord) {
          const activeTranslation =
            existingRecord.edited_result || existingRecord.result;
          return NextResponse.json({
            success: true,
            cached: true,
            translation: activeTranslation,
          });
        }
      }

      return NextResponse.json(
        { error: "Failed to persist translation result. Please try again." },
        { status: 500 }
      );
    }

    // 8. Return newly generated translation
    return NextResponse.json(
      {
        success: true,
        cached: false,
        translation: translationResult,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred during translation processing." },
      { status: 500 }
    );
  }
}

/**
 * GET /api/translate
 *
 * Retrieves the authenticated user's latest active skill translation (if any).
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to view translations." },
        { status: 401 }
      );
    }

    const { data: record, error } = await supabase
      .from("skill_translations")
      .select("id, input_hash, result, edited_result, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch active translation." },
        { status: 500 }
      );
    }

    if (!record) {
      return NextResponse.json({
        success: true,
        translation: null,
      });
    }

    const activeTranslation = record.edited_result || record.result;
    const parseResult = translationResponseSchema.safeParse(activeTranslation);

    return NextResponse.json({
      success: true,
      translation: parseResult.success ? parseResult.data : null,
      created_at: record.created_at,
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching translation." },
      { status: 500 }
    );
  }
}
