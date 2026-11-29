import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardNavigation from "@/components/dashboard/DashboardNavigation";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard – SecondMission",
  description: "Veteran Career Transition Mission Control Dashboard",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#FAFAF7" }}>
      <DashboardHeader
        fullName={
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "Veteran"
        }
        email={user.email || ""}
      />
      <div className="flex flex-1 flex-col md:flex-row max-w-7xl w-full mx-auto">
        <DashboardNavigation />
        <main className="flex-1 min-w-0 py-8 px-4 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
