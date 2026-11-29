"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import SignOutButton from "./SignOutButton";

interface DashboardHeaderProps {
  fullName: string;
  email: string;
}

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard Overview",
  "/dashboard/profile": "My Profile",
  "/dashboard/skill-translation": "AI Skill Translation",
  "/dashboard/careers": "Career Recommendations",
  "/dashboard/skill-gap": "Skill Gap Analysis",
  "/dashboard/roadmap": "Career Transition Roadmap",
  "/dashboard/jobs": "Job Discovery",
};

export default function DashboardHeader({
  fullName,
  email,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const careerId = searchParams.get("careerId");
  const title = PAGE_TITLES[pathname] || "Dashboard";
  const dashboardHref = careerId
    ? `/dashboard?careerId=${encodeURIComponent(careerId)}`
    : "/dashboard";
  const initials =
    fullName
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "SM";

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b shadow-xs"
      style={{ borderColor: "#E8EAE6" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href={dashboardHref} className="flex items-center gap-2">
              <span
                className="text-lg sm:text-xl font-bold tracking-tight"
                style={{ color: "#344536" }}
              >
                Second<span style={{ color: "#4B6043" }}>Mission</span>
              </span>
            </Link>
            <span
              className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider rounded-md px-2 py-0.5 border"
              style={{
                backgroundColor: "#FAFAF7",
                borderColor: "#E8EAE6",
                color: "#747B73",
              }}
            >
              {title}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2.5">
              <div
                className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ backgroundColor: "#344536", color: "#B8C4B0" }}
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="hidden md:block text-left">
                <p
                  className="text-xs font-semibold leading-tight truncate max-w-[150px]"
                  style={{ color: "#344536" }}
                >
                  {fullName}
                </p>
                <p
                  className="text-[10px] truncate max-w-[150px]"
                  style={{ color: "#747B73" }}
                >
                  {email}
                </p>
              </div>
            </div>
            <div className="h-5 w-px bg-gray-200" aria-hidden="true" />
            <SignOutButton />
          </div>
        </div>
        <div
          className="pb-2 text-xs font-semibold sm:hidden"
          style={{ color: "#747B73" }}
        >
          {title}
        </div>
      </div>
    </header>
  );
}
