import React from "react";
import SkillTranslationSection from "@/components/dashboard/SkillTranslationSection";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

export default async function SkillTranslationPage() {
  const { profile } = await getDashboardContext();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#344536]">
          AI Skill Translation
        </h1>
        <p className="mt-1 text-sm text-[#747B73]">
          Translate documented military responsibilities into civilian skills.
        </p>
      </div>
      <SkillTranslationSection
        isOnboardingComplete={Boolean(profile?.onboarding_completed)}
      />
    </div>
  );
}
