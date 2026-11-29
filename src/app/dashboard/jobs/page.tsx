import React from "react";
import JobDiscoverySection from "@/components/dashboard/JobDiscoverySection";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

export default async function JobsPage() {
  const { profile } = await getDashboardContext();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#344536]">
          Job Discovery
        </h1>
        <p className="mt-1 text-sm text-[#747B73]">
          Search live openings from Jooble and Adzuna, ranked by profile alignment when available.
        </p>
      </div>
      <section id="job-discovery-section">
        <JobDiscoverySection
          isOnboardingComplete={Boolean(profile?.onboarding_completed)}
          defaultRole={
            profile?.preferred_roles?.[0] ||
            profile?.preferred_industries?.[0] ||
            "Operations Manager"
          }
          defaultLocation={profile?.preferred_location || "India"}
        />
      </section>
    </div>
  );
}
