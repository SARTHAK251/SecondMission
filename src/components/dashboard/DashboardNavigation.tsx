"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  BrainCircuit,
  Compass,
  LayoutDashboard,
  Target,
  UserRound,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "My Profile", icon: UserRound },
  {
    href: "/dashboard/skill-translation",
    label: "AI Skill Translation",
    icon: BrainCircuit,
  },
  { href: "/dashboard/careers", label: "Career Recommendations", icon: Target },
  { href: "/dashboard/skill-gap", label: "Skill Gap Analysis", icon: BarChart3 },
  { href: "/dashboard/roadmap", label: "Transition Roadmap", icon: Compass },
  { href: "/dashboard/jobs", label: "Job Discovery", icon: Briefcase },
];

const CAREER_ROUTES = new Set([
  "/dashboard",
  "/dashboard/careers",
  "/dashboard/skill-gap",
  "/dashboard/roadmap",
]);

export default function DashboardNavigation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const careerId = searchParams.get("careerId");

  return (
    <aside
      className="w-full border-b md:w-60 md:shrink-0 md:border-b-0 md:border-r"
      style={{ borderColor: "#E8EAE6", backgroundColor: "#FFFFFF" }}
    >
      <nav
        aria-label="Dashboard"
        className="flex gap-1 overflow-x-auto p-3 md:sticky md:top-16 md:flex-col md:overflow-visible"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          const target =
            careerId && CAREER_ROUTES.has(href)
              ? `${href}?careerId=${encodeURIComponent(careerId)}`
              : href;

          return (
            <Link
              key={href}
              href={target}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors md:w-full ${
                isActive
                  ? "bg-[#EDF1EA] text-[#344536]"
                  : "text-[#747B73] hover:bg-[#FAFAF7] hover:text-[#344536]"
              }`}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
