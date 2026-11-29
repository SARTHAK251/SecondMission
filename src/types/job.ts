import { z } from "zod";

/**
 * TypeScript types and Zod schemas for SecondMission Job Discovery Engine
 */

export type JobProvider = "jooble" | "adzuna";

export interface ProviderAttribution {
  provider: JobProvider;
  text: string;
  url: string;
  logo_url?: string;
  requires_badge: boolean;
}

export type JobRequirementClassification =
  | "demonstrated"
  | "needs_assessment"
  | "not_yet_demonstrated";

export interface JobRequirementMatch {
  requirement: string;
  classification: JobRequirementClassification;
  explanation: string;
  related_skill?: string;
  evidence_quote?: string;
}

export interface JobMatchResult {
  score: number; // 0 to 100 explainable profile-alignment score
  tier:
    | "High Alignment"
    | "Moderate Alignment"
    | "Developing Alignment"
    | "Low Alignment";
  summary: string;
  matched_skills: string[]; // Demonstrated civilian skill names
  needs_assessment_skills: string[]; // Skills requiring further validation
  remaining_requirements: string[]; // Requirements not yet demonstrated
  requirements: JobRequirementMatch[];
  confidence: "high" | "medium" | "low";
  disclaimer: string;
}

export interface JobListing {
  id: string;
  provider: JobProvider;
  provider_id: string;
  title: string;
  company: string;
  location: string;
  description_snippet: string;
  salary: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  employment_type: string | null;
  source: string;
  original_url: string;
  updated_at: string | null;
  attribution: ProviderAttribution;
  match?: JobMatchResult | null;
}

export interface ProviderStatus {
  status: "success" | "error" | "skipped";
  count: number;
  error?: string;
}

export interface JobSearchResponse {
  success: boolean;
  jobs: JobListing[];
  total_count: number;
  page: number;
  limit: number;
  providers: {
    jooble: ProviderStatus;
    adzuna: ProviderStatus;
  };
  warnings: string[];
  has_translation?: boolean;
}

export interface JobSearchParams {
  query?: string;
  location?: string;
  page?: number;
  limit?: number;
  provider?: "all" | "jooble" | "adzuna";
  sort?: "match" | "recent";
}

/**
 * Zod schema for validating query parameters in GET /api/jobs
 */
export const jobSearchQuerySchema = z.object({
  query: z
    .string()
    .trim()
    .max(100, "Search query cannot exceed 100 characters")
    .optional(),
  location: z
    .string()
    .trim()
    .max(100, "Location cannot exceed 100 characters")
    .optional(),
  page: z.coerce
    .number()
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .max(50, "Page cannot exceed 50")
    .default(1),
  limit: z.coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(50, "Limit cannot exceed 50")
    .default(10),
  provider: z
    .enum(["all", "jooble", "adzuna"])
    .default("all"),
  sort: z
    .enum(["match", "recent"])
    .default("match")
    .optional(),
});

export type ValidatedJobSearchQuery = z.infer<typeof jobSearchQuerySchema>;

/**
 * Raw Jooble Job item schema for external API response validation
 */
export const rawJoobleJobSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((v) => String(v)),
  title: z.string().default("Untitled Role"),
  location: z.string().default("India"),
  snippet: z.string().default(""),
  salary: z.string().nullable().optional(),
  source: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  link: z.string().default("#"),
  company: z.string().nullable().optional(),
  updated: z.string().nullable().optional(),
}).passthrough();

export const rawJoobleResponseSchema = z.object({
  totalCount: z.number().default(0),
  jobs: z.array(rawJoobleJobSchema).default([]),
}).passthrough();

export type RawJoobleResponse = z.infer<typeof rawJoobleResponseSchema>;
export type RawJoobleJob = z.infer<typeof rawJoobleJobSchema>;

/**
 * Raw Adzuna Job item schema for external API response validation
 */
export const rawAdzunaJobSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((v) => String(v)),
  title: z.string().default("Untitled Role"),
  description: z.string().default(""),
  location: z
    .object({
      display_name: z.string().default("India"),
      area: z.array(z.string()).optional(),
    })
    .default({ display_name: "India" }),
  company: z
    .object({
      display_name: z.string().default("Direct Employer"),
    })
    .default({ display_name: "Direct Employer" }),
  redirect_url: z.string().default("#"),
  salary_min: z.number().nullable().optional(),
  salary_max: z.number().nullable().optional(),
  contract_type: z.string().nullable().optional(),
  contract_time: z.string().nullable().optional(),
  created: z.string().nullable().optional(),
  category: z
    .object({
      label: z.string().optional(),
      tag: z.string().optional(),
    })
    .optional(),
}).passthrough();

export const rawAdzunaResponseSchema = z.object({
  count: z.number().default(0),
  results: z.array(rawAdzunaJobSchema).default([]),
}).passthrough();

export type RawAdzunaResponse = z.infer<typeof rawAdzunaResponseSchema>;
export type RawAdzunaJob = z.infer<typeof rawAdzunaJobSchema>;
