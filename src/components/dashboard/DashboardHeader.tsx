import React from "react";
import Link from "next/link";
import { User as UserIcon } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import SignOutButton from "./SignOutButton";

interface DashboardHeaderProps {
  user: User;
}

export default function DashboardHeader({ user }: DashboardHeaderProps) {
  const fullName =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Veteran";

  const initials = fullName
    .split(" ")
    .map((part: string) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "SM";

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b shadow-xs"
      style={{ borderColor: "#E8EDF3" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span
                className="text-lg sm:text-xl font-bold tracking-tight"
                style={{ color: "#142B45" }}
              >
                Second<span style={{ color: "#C5A059" }}>Mission</span>
              </span>
            </Link>
            <span
              className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider rounded-md px-2 py-0.5 border"
              style={{
                backgroundColor: "#F5F7FA",
                borderColor: "#DCE4EF",
                color: "#456789",
              }}
            >
              Transition Portal
            </span>
          </div>

          {/* User & Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2.5">
              <div
                className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ backgroundColor: "#142B45", color: "#C5A059" }}
              >
                {initials}
              </div>
              <div className="hidden md:block text-left">
                <p
                  className="text-xs font-semibold leading-tight truncate max-w-[150px]"
                  style={{ color: "#142B45" }}
                >
                  {fullName}
                </p>
                <p className="text-[10px] truncate max-w-[150px]" style={{ color: "#456789" }}>
                  {user.email}
                </p>
              </div>
            </div>

            <div className="h-5 w-px bg-gray-200" aria-hidden="true" />

            <SignOutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
