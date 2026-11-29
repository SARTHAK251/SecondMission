import React from "react";
import CareerRecommendationsSection from "@/components/dashboard/CareerRecommendationsSection";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

interface CareersPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CareersPage({
  searchParams,
}: CareersPageProps) {
  const [{ profile }, params] = await Promise.all([
    getDashboardContext(),
    searchParams,
  ]);
  const selectedCareerId =
    typeof params.careerId === "string" ? params.careerId : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#344536]">
          Career Recommendations
        </h1>
        <p className="mt-1 text-sm text-[#747B73]">
          Explore civilian roles matched to your translated skills and career preferences.
        </p>
      </div>
      <CareerRecommendationsSection
        isOnboardingComplete={Boolean(profile?.onboarding_completed)}
        selectedCareerId={selectedCareerId}
      />
    </div>
  );
}
