import { z } from "zod";

/**
 * Custom numeric validator for years_of_service that prevents unsafe coercion.
 * Accepts finite integers between 0 and 60.
 * Rejects NaN, Infinity, negative values, and non-numeric strings without silent conversion.
 */
const createYearsOfServiceSchema = (isOptional: boolean) =>
  z.preprocess((val) => {
    if (val === undefined || val === null || val === "") {
      return undefined;
    }
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed === "") return undefined;
      if (!/^\d+$/.test(trimmed)) {
        return "INVALID_NUMERIC_STRING";
      }
      return parseInt(trimmed, 10);
    }
    return val;
  }, isOptional
    ? z
        .number({ message: "Years of service must be a valid number" })
        .int("Years of service must be a whole number")
        .min(0, "Years of service cannot be negative")
        .max(60, "Years of service cannot exceed 60 years")
        .refine((v) => Number.isFinite(v) && !Number.isNaN(v), {
          message: "Years of service must be a finite number",
        })
        .optional()
    : z
        .number({
          message: "Years of service must be a valid number",
        })
        .int("Years of service must be a whole number")
        .min(0, "Years of service cannot be negative")
        .max(60, "Years of service cannot exceed 60 years")
        .refine((v) => Number.isFinite(v) && !Number.isNaN(v), {
          message: "Years of service must be a finite number",
        })
  );

/**
 * Validation schema for saving progress or draft onboarding data.
 * Enforces strict upper bounds, array limits, and type safety,
 * while permitting partial/in-progress data across steps.
 */
export const onboardingDraftSchema = z.object({
  full_name: z
    .string()
    .trim()
    .max(100, "Full name cannot exceed 100 characters")
    .optional(),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number cannot exceed 20 characters")
    .optional(),
  location: z
    .string()
    .trim()
    .max(100, "Location cannot exceed 100 characters")
    .optional(),
  years_of_service: createYearsOfServiceSchema(true),
  service_category: z
    .string()
    .trim()
    .max(60, "Service category cannot exceed 60 characters")
    .optional(),
  rank_level: z
    .string()
    .trim()
    .max(60, "Rank level cannot exceed 60 characters")
    .optional(),
  military_role_title: z
    .string()
    .trim()
    .max(100, "Military role title cannot exceed 100 characters")
    .optional(),
  responsibilities: z
    .string()
    .trim()
    .max(4000, "Responsibilities cannot exceed 4000 characters")
    .optional(),
  highest_qualification: z
    .string()
    .trim()
    .max(100, "Highest qualification cannot exceed 100 characters")
    .optional(),
  certifications: z
    .array(
      z
        .string()
        .trim()
        .max(100, "Each certification cannot exceed 100 characters")
    )
    .max(20, "Cannot exceed 20 certifications")
    .optional(),
  preferred_industries: z
    .array(
      z
        .string()
        .trim()
        .max(100, "Each preferred industry cannot exceed 100 characters")
    )
    .max(10, "Cannot exceed 10 preferred industries")
    .optional(),
  preferred_roles: z
    .array(
      z
        .string()
        .trim()
        .max(100, "Each preferred role cannot exceed 100 characters")
    )
    .max(10, "Cannot exceed 10 preferred roles")
    .optional(),
  preferred_location: z
    .string()
    .trim()
    .max(100, "Preferred location cannot exceed 100 characters")
    .optional(),
  onboarding_completed: z.boolean().optional(),
  security_certified: z.boolean().optional(),
});

/**
 * Validation schema for final onboarding submission.
 * Enforces all required fields, minimum substance, and strict upper bounds before setting onboarding_completed = true.
 */
export const onboardingSubmissionSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(100, "Full name cannot exceed 100 characters"),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number cannot exceed 20 characters")
    .optional(),
  location: z
    .string()
    .trim()
    .min(1, "Current location is required")
    .max(100, "Current location cannot exceed 100 characters"),
  years_of_service: createYearsOfServiceSchema(false),
  service_category: z
    .string()
    .trim()
    .min(1, "Please select your primary service category")
    .max(60, "Service category cannot exceed 60 characters"),
  rank_level: z
    .string()
    .trim()
    .max(60, "Rank level cannot exceed 60 characters")
    .optional(),
  military_role_title: z
    .string()
    .trim()
    .max(100, "Military role title cannot exceed 100 characters")
    .optional(),
  responsibilities: z
    .string()
    .trim()
    .min(
      25,
      "Please write at least 25 characters describing your core responsibilities"
    )
    .max(4000, "Responsibilities cannot exceed 4000 characters"),
  highest_qualification: z
    .string()
    .trim()
    .min(1, "Please select your highest level of education")
    .max(100, "Highest qualification cannot exceed 100 characters"),
  certifications: z
    .array(
      z
        .string()
        .trim()
        .max(100, "Each certification cannot exceed 100 characters")
    )
    .max(20, "Cannot exceed 20 certifications")
    .default([]),
  preferred_industries: z
    .array(
      z
        .string()
        .trim()
        .max(100, "Each preferred industry cannot exceed 100 characters")
    )
    .min(1, "Please select at least one target industry")
    .max(10, "Cannot exceed 10 preferred industries"),
  preferred_roles: z
    .array(
      z
        .string()
        .trim()
        .max(100, "Each preferred role cannot exceed 100 characters")
    )
    .min(1, "Please select or add at least one target role")
    .max(10, "Cannot exceed 10 preferred roles"),
  preferred_location: z
    .string()
    .trim()
    .min(1, "Target location / remote preference is required")
    .max(100, "Preferred location cannot exceed 100 characters"),
  onboarding_completed: z.literal(true),
  security_certified: z.literal(true, {
    message: "Unclassified security certification is required before completing onboarding.",
  }),
});

export type OnboardingDraftInput = z.infer<typeof onboardingDraftSchema>;
export type OnboardingSubmissionInput = z.infer<typeof onboardingSubmissionSchema>;
