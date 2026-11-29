import { z } from "zod";

/**
 * Validation schema for saving progress or draft onboarding data.
 * Permits partial/in-progress data so the user does not lose progress across steps.
 */
export const onboardingDraftSchema = z.object({
  full_name: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  location: z.string().optional().default(""),
  years_of_service: z.coerce.number().min(0).max(60).default(0),
  service_category: z.string().optional().default(""),
  responsibilities: z.string().optional().default(""),
  highest_qualification: z.string().optional().default(""),
  certifications: z.array(z.string()).default([]),
  preferred_industries: z.array(z.string()).default([]),
  preferred_roles: z.array(z.string()).default([]),
  preferred_location: z.string().optional().default(""),
  onboarding_completed: z.literal(false).default(false),
});

/**
 * Validation schema for final onboarding submission.
 * Enforces all required fields before setting onboarding_completed = true.
 */
export const onboardingSubmissionSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required"),
  phone: z.string().trim().min(7, "Please enter a valid contact phone number"),
  location: z.string().trim().min(1, "Current location is required"),
  years_of_service: z.coerce
    .number()
    .min(0, "Years of service cannot be negative")
    .max(50, "Years of service must be 50 or less"),
  service_category: z
    .string()
    .trim()
    .min(1, "Please select your primary service category"),
  responsibilities: z
    .string()
    .trim()
    .min(
      25,
      "Please write at least 25 characters describing your core responsibilities"
    ),
  highest_qualification: z
    .string()
    .trim()
    .min(1, "Please select your highest level of education"),
  certifications: z.array(z.string()).default([]),
  preferred_industries: z
    .array(z.string())
    .min(1, "Please select at least one target industry"),
  preferred_roles: z
    .array(z.string())
    .min(1, "Please select or add at least one target role"),
  preferred_location: z
    .string()
    .trim()
    .min(1, "Target location / remote preference is required"),
  onboarding_completed: z.literal(true),
});

export type OnboardingDraftInput = z.infer<typeof onboardingDraftSchema>;
export type OnboardingSubmissionInput = z.infer<typeof onboardingSubmissionSchema>;
