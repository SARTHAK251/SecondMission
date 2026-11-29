import React from "react";
import CareerTransitionRoadmapSection from "@/components/dashboard/CareerTransitionRoadmapSection";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

interface RoadmapPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function RoadmapPage({ searchParams }: RoadmapPageProps) {
  const [{ profile, user }, params] = await Promise.all([
    getDashboardContext(),
    searchParams,
  ]);
  const careerId =
    typeof params.careerId === "string" ? params.careerId : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#344536]">
          Career Transition Roadmap
        </h1>
        <p className="mt-1 text-sm text-[#747B73]">
          Follow the milestones and learning tasks generated for your selected career.
        </p>
      </div>
      <CareerTransitionRoadmapSection
        isOnboardingComplete={Boolean(profile?.onboarding_completed)}
        userId={user.id}
        initialCareerId={careerId}
      />
    </div>
  );
}
