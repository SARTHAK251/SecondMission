import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import type { VeteranProfile } from "@/types/onboarding";

export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function OnboardingPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const isEditMode = resolvedSearchParams?.edit === "true";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/onboarding");
  }

  // Fetch existing veteran profile if available
  const { data: profile } = await supabase
    .from("veteran_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<VeteranProfile>();

  // If onboarding is already completed and not in explicit edit mode, redirect to dashboard
  if (profile?.onboarding_completed && !isEditMode) {
    redirect("/dashboard");
  }

  return (
    <OnboardingWizard
      userId={user.id}
      initialProfile={profile}
      userEmail={user.email}
      userFullName={user.user_metadata?.full_name}
      isEditMode={isEditMode}
    />
  );
}
