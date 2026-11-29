import { z } from "zod";

/**
 * Validates the word count of a string (inclusive range).
 */
const hasWordCountBetween = (val: string, minWords: number, maxWords: number) => {
  const words = val.trim().split(/\s+/).filter(Boolean);
  return words.length >= minWords && words.length <= maxWords;
};

/**
 * Schema for an individual translated civilian skill.
 * Strict: unexpected fields are rejected.
 */
export const skillItemSchema = z
  .object({
    civilian_skill: z
      .string()
      .trim()
      .min(2, "Civilian skill must be at least 2 characters")
      .max(80, "Civilian skill cannot exceed 80 characters"),
    category: z
      .string()
      .trim()
      .min(2, "Category must be at least 2 characters")
      .max(40, "Category cannot exceed 40 characters"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(250, "Description cannot exceed 250 characters"),
    evidence_quote: z
      .string()
      .trim()
      .min(1, "Evidence quote is required")
      .refine(
        (val) => hasWordCountBetween(val, 1, 15),
        { message: "Evidence quote must be between 1 and 15 words" }
      ),
  })
  .strict();

/**
 * Schema for a sufficient translation result.
 * Requires 1 to 8 skills.
 */
const sufficientTranslationSchema = z
  .object({
    status: z.literal("sufficient"),
    summary: z
      .string()
      .trim()
      .min(10, "Summary must be at least 10 characters")
      .max(300, "Summary cannot exceed 300 characters"),
    skills: z
      .array(skillItemSchema)
      .min(1, "At least 1 skill is required when status is sufficient")
      .max(8, "Cannot exceed 8 skills"),
  })
  .strict();

/**
 * Schema for an insufficient translation result.
 * Requires zero skills.
 */
const insufficientTranslationSchema = z
  .object({
    status: z.literal("insufficient"),
    summary: z
      .string()
      .trim()
      .min(10, "Summary must be at least 10 characters")
      .max(300, "Summary cannot exceed 300 characters"),
    skills: z
      .array(skillItemSchema)
      .max(0, "Skills must be empty when status is insufficient"),
  })
  .strict();

/**
 * Strict schema for the AI translation response.
 * Uses discriminated union on 'status' to enforce:
 * - When status is 'sufficient': 1 to 8 skills.
 * - When status is 'insufficient': 0 skills.
 * - Rejects any unexpected top-level or nested fields.
 */
export const translationResponseSchema = z.discriminatedUnion("status", [
  sufficientTranslationSchema,
  insufficientTranslationSchema,
]);

export type SkillItem = z.infer<typeof skillItemSchema>;
export type TranslationResponse = z.infer<typeof translationResponseSchema>;
