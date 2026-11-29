import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/dashboard/SignOutButton";

export const instant = false;

export const metadata: Metadata = {
  title: "Veteran Onboarding – SecondMission",
  description: "Configure your military-to-civilian career transition profile.",
};

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/onboarding");
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#F5F7FA" }}>
      {/* Top Header */}
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b shadow-xs"
        style={{ borderColor: "#E8EDF3" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span
                className="text-lg sm:text-xl font-bold tracking-tight"
                style={{ color: "#142B45" }}
              >
                Second<span style={{ color: "#C5A059" }}>Mission</span>
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 hidden sm:inline">
                Signed in as <strong className="text-gray-700">{user.email}</strong>
              </span>
              <div className="h-4 w-px bg-gray-200 hidden sm:block" />
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-16">{children}</main>
    </div>
  );
}
