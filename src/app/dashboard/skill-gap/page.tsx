import React from "react";
import SkillGapAnalysisSection from "@/components/dashboard/SkillGapAnalysisSection";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

interface SkillGapPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SkillGapPage({
  searchParams,
}: SkillGapPageProps) {
  const [{ profile }, params] = await Promise.all([
    getDashboardContext(),
    searchParams,
  ]);
  const careerId =
    typeof params.careerId === "string" ? params.careerId : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#344536]">
          Skill Gap Analysis
        </h1>
        <p className="mt-1 text-sm text-[#747B73]">
          Review demonstrated skills, development areas, and readiness for your selected career.
        </p>
      </div>
      <SkillGapAnalysisSection
        isOnboardingComplete={Boolean(profile?.onboarding_completed)}
        initialCareerId={careerId}
      />
    </div>
  );
}
