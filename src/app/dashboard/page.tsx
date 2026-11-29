import React from "react";
import DashboardOverviewSection from "@/components/dashboard/DashboardOverviewSection";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

interface DashboardPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const [{ profile, user }, params] = await Promise.all([
    getDashboardContext(),
    searchParams,
  ]);
  const careerId =
    typeof params.careerId === "string" ? params.careerId : null;

  return (
    <DashboardOverviewSection
      isOnboardingComplete={Boolean(profile?.onboarding_completed)}
      onboardingJustCompleted={params.onboarding === "complete"}
      isEmailConfirmed={Boolean(user.email_confirmed_at)}
      userEmail={user.email || ""}
      userId={user.id}
      fullName={
        profile?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Veteran"
      }
      defaultRole={
        profile?.preferred_roles?.[0] ||
        profile?.preferred_industries?.[0] ||
        "Operations Manager"
      }
      defaultLocation={profile?.preferred_location || "India"}
      initialCareerId={careerId}
    />
  );
}
