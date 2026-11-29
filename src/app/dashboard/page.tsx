import React from "react";
import Link from "next/link";
import {
  BrainCircuit,
  FileText,
  Target,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Mail,
  UserCheck,
  Edit2,
  Sparkles,
  BarChart3,
  Compass,
  Briefcase,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { VeteranProfile } from "@/types/onboarding";
import SkillTranslationSection from "@/components/dashboard/SkillTranslationSection";
import CareerRecommendationsSection from "@/components/dashboard/CareerRecommendationsSection";
import SkillGapAnalysisSection from "@/components/dashboard/SkillGapAnalysisSection";
import CareerTransitionRoadmapSection from "@/components/dashboard/CareerTransitionRoadmapSection";
import JobDiscoverySection from "@/components/dashboard/JobDiscoverySection";

export const instant = false;

interface DashboardPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const resolvedSearchParams = await searchParams;
  const onboardingJustCompleted = resolvedSearchParams?.onboarding === "complete";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Fetch veteran profile from public.veteran_profiles
  const { data: profile } = await supabase
    .from("veteran_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<VeteranProfile>();

  const fullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Veteran";

  const isOnboardingComplete = Boolean(profile?.onboarding_completed);
  const isEmailConfirmed = Boolean(user.email_confirmed_at);
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recently";

  const defaultJobRole =
    profile?.preferred_roles?.[0] ||
    profile?.preferred_industries?.[0] ||
    "Operations Manager";
  const defaultJobLocation = profile?.preferred_location || "India";

  return (
    <div className="space-y-8">
      {/* Onboarding Just Completed Success Banner */}
      {onboardingJustCompleted && (
        <div
          role="status"
          className="rounded-xl p-4 border flex items-start gap-3 bg-emerald-50 border-emerald-200 text-emerald-900 shadow-xs"
        >
          <CheckCircle2 size={20} className="shrink-0 mt-0.5 text-emerald-600" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-sm text-emerald-950 mb-0.5">
              Mission Onboarding Complete!
            </p>
            <p>
              Your service background and career preferences have been saved securely to your
              profile. You can now explore AI translation models and matched career opportunities.
            </p>
          </div>
        </div>
      )}

      {/* Onboarding Pending Action Banner */}
      {!isOnboardingComplete && (
        <div
          role="status"
          className="rounded-xl p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
          style={{
            backgroundColor: "#FFFBEB",
            borderColor: "#FDE68A",
            color: "#92400E",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="shrink-0 mt-0.5 text-amber-600" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-sm text-amber-950 mb-0.5">
                Complete Your Veteran Onboarding
              </p>
              <p>
                Provide your military occupational background and target career preferences to
                activate AI skill translation and unlock personalized job pathways.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95 shrink-0"
            style={{ backgroundColor: "#142B45" }}
          >
            <span>Start Onboarding</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Verification Notice if pending */}
      {!isEmailConfirmed && (
        <div
          role="status"
          className="rounded-xl p-4 border flex items-start gap-3"
          style={{
            backgroundColor: "#FEFCE8",
            borderColor: "#FEF08A",
            color: "#854D0E",
          }}
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-yellow-600" />
          <div className="text-xs leading-relaxed">
            <p className="font-semibold text-sm mb-0.5">Email Verification Pending</p>
            <p>
              We sent a verification link to <strong>{user.email}</strong>. Please confirm your
              email address to complete your full veteran profile and enable employer connections.
            </p>
          </div>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div
        className="rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-sm"
        style={{ backgroundColor: "#142B45" }}
      >
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: "#1A3450", color: "#C5A059" }}
            >
              <ShieldCheck size={14} />
              <span>Mission Control</span>
            </div>
            {isOnboardingComplete && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-800"
              >
                <CheckCircle2 size={12} />
                Profile Active
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {fullName}
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "#8DAFC7" }}>
            {isOnboardingComplete
              ? `Your profile is configured for ${profile?.service_category || "military career transition"}. SecondMission is ready to translate your competencies into civilian roles.`
              : "Your service built critical leadership, operational, and technical competencies. Complete your onboarding to unlock custom career pathways."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {isOnboardingComplete ? (
              <>
                <Link
                  href="/onboarding?edit=true"
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white border transition-colors hover:bg-white/10"
                  style={{ borderColor: "#456789" }}
                >
                  <Edit2 size={13} />
                  Edit Onboarding Profile
                </Link>
                <Link
                  href="#skill-translation"
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "#C5A059" }}
                >
                  <Sparkles size={13} />
                  Explore AI Skill Translation
                </Link>
              </>
            ) : (
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#C5A059" }}
              >
                Complete Onboarding
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        {/* Decorative background element */}
        <div
          className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden lg:block"
          style={{
            backgroundImage:
              "radial-gradient(circle at 100% 50%, #C5A059 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Status Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Account Status */}
        <div
          className="bg-white p-5 rounded-xl border shadow-xs"
          style={{ borderColor: "#E8EDF3" }}
        >
          <p className="text-xs font-medium" style={{ color: "#456789" }}>
            Account Status
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-lg font-bold" style={{ color: "#142B45" }}>
              Active
            </span>
          </div>
          <p className="mt-1 text-[11px]" style={{ color: "#456789" }}>
            Authenticated via Supabase
          </p>
        </div>

        {/* Onboarding Status */}
        <div
          className="bg-white p-5 rounded-xl border shadow-xs"
          style={{ borderColor: "#E8EDF3" }}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium" style={{ color: "#456789" }}>
              Veteran Profile
            </p>
            {isOnboardingComplete && (
              <Link
                href="/onboarding?edit=true"
                className="text-[11px] font-semibold hover:underline"
                style={{ color: "#456789" }}
              >
                Edit
              </Link>
            )}
          </div>
          <div className="mt-2 flex items-center gap-2">
            {isOnboardingComplete ? (
              <>
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span className="text-lg font-bold text-emerald-600">Complete</span>
              </>
            ) : (
              <>
                <AlertTriangle size={16} className="text-amber-500" />
                <span className="text-lg font-bold text-amber-600">Pending</span>
              </>
            )}
          </div>
          <p className="mt-1 text-[11px] truncate" style={{ color: "#456789" }}>
            {isOnboardingComplete
              ? `${profile?.years_of_service || 0} yrs service documented`
              : "Action required to unlock AI tools"}
          </p>
        </div>

        {/* Skill Translation */}
        <div
          className="bg-white p-5 rounded-xl border shadow-xs"
          style={{ borderColor: "#E8EDF3" }}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium" style={{ color: "#456789" }}>
              Skill Translation
            </p>
            {isOnboardingComplete && (
              <Link
                href="#skill-translation"
                className="text-[11px] font-semibold hover:underline"
                style={{ color: "#456789" }}
              >
                View
              </Link>
            )}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <BrainCircuit size={16} style={{ color: "#C5A059" }} />
            <span className="text-lg font-bold" style={{ color: "#142B45" }}>
              {isOnboardingComplete ? "Ready to Map" : "Awaiting Info"}
            </span>
          </div>
          <p className="mt-1 text-[11px] truncate" style={{ color: "#456789" }}>
            {isOnboardingComplete
              ? profile?.service_category || "Service data loaded"
              : "Profile awaiting service data"}
          </p>
        </div>

        {/* Member Since */}
        <div
          className="bg-white p-5 rounded-xl border shadow-xs"
          style={{ borderColor: "#E8EDF3" }}
        >
          <p className="text-xs font-medium" style={{ color: "#456789" }}>
            Member Since
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Calendar size={16} style={{ color: "#456789" }} />
            <span className="text-lg font-bold" style={{ color: "#142B45" }}>
              {memberSince}
            </span>
          </div>
          <p className="mt-1 text-[11px]" style={{ color: "#456789" }}>
            SecondMission Veteran Community
          </p>
        </div>
      </div>

      {/* Target Career Snapshot (If Onboarding Completed) */}
      {isOnboardingComplete && profile && (
        <div
          className="bg-white rounded-2xl p-6 border shadow-xs space-y-4"
          style={{ borderColor: "#E8EDF3" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "#142B45" }}>
              Transition Profile Snapshot
            </h2>
            <Link
              href="/onboarding?edit=true"
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: "#456789" }}
            >
              <Edit2 size={12} />
              Edit Profile
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-[#F5F7FA] p-3.5 rounded-xl">
              <span className="text-gray-400 block text-[11px] mb-1">Target Roles</span>
              <div className="flex flex-wrap gap-1">
                {profile.preferred_roles && profile.preferred_roles.length > 0 ? (
                  profile.preferred_roles.map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-800 font-medium text-[11px]"
                    >
                      {r}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-400">None specified</span>
                )}
              </div>
            </div>

            <div className="bg-[#F5F7FA] p-3.5 rounded-xl">
              <span className="text-gray-400 block text-[11px] mb-1">Target Industries</span>
              <div className="flex flex-wrap gap-1">
                {profile.preferred_industries && profile.preferred_industries.length > 0 ? (
                  profile.preferred_industries.map((ind) => (
                    <span
                      key={ind}
                      className="px-2 py-0.5 rounded-md bg-[#142B45] text-white font-medium text-[11px]"
                    >
                      {ind}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-400">None specified</span>
                )}
              </div>
            </div>

            <div className="bg-[#F5F7FA] p-3.5 rounded-xl">
              <span className="text-gray-400 block text-[11px] mb-1">Target Location</span>
              <p className="font-semibold text-gray-800">
                {profile.preferred_location || "Open / Remote"}
              </p>
              <span className="text-gray-400 block text-[11px] mt-2 mb-0.5">Highest Education</span>
              <p className="font-medium text-gray-700">
                {profile.highest_qualification || "Not specified"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AI Skill Translation Engine */}
      <section id="skill-translation" className="scroll-mt-6">
        <SkillTranslationSection isOnboardingComplete={isOnboardingComplete} />
      </section>

      {/* Career Recommendations Section */}
      <section id="career-recommendations-section" className="scroll-mt-6">
        <CareerRecommendationsSection isOnboardingComplete={isOnboardingComplete} />
      </section>

      {/* Skill Gap Analysis Section */}
      <section id="skill-gap-analysis-section" className="scroll-mt-6">
        <SkillGapAnalysisSection isOnboardingComplete={isOnboardingComplete} />
      </section>

      {/* Career Transition Roadmap Section */}
      <section id="career-roadmap-section" className="scroll-mt-6">
        <CareerTransitionRoadmapSection
          isOnboardingComplete={isOnboardingComplete}
          userId={user.id}
        />
      </section>

      {/* Real-World Job Discovery Section */}
      <section id="job-discovery-section" className="scroll-mt-6">
        <JobDiscoverySection
          isOnboardingComplete={isOnboardingComplete}
          defaultRole={defaultJobRole}
          defaultLocation={defaultJobLocation}
        />
      </section>

      {/* Core Mission Modules */}
      <div>
        <h2 className="text-lg font-bold mb-4" style={{ color: "#142B45" }}>
          Transition Modules
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
          {[
            {
              title: "AI Skill Translation",
              desc: "Translate MOS / AFSC / Rating codes into civilian industry competencies.",
              icon: BrainCircuit,
              href: isOnboardingComplete ? "#skill-translation" : "/onboarding",
              status: isOnboardingComplete ? "Ready" : "Step 1",
            },
            {
              title: "Career Recommendations",
              desc: "View civilian roles mathematically matched to your leadership and technical skills.",
              icon: Target,
              href: isOnboardingComplete ? "#career-recommendations-section" : "/onboarding",
              status: isOnboardingComplete ? "Ready" : "Step 2",
            },
            {
              title: "Skill Gap Analysis",
              desc: "Assess competency overlap, review evidence, and identify growth areas for any career.",
              icon: BarChart3,
              href: isOnboardingComplete ? "#skill-gap-analysis-section" : "/onboarding",
              status: isOnboardingComplete ? "Ready" : "Step 3",
            },
            {
              title: "Transition Roadmap",
              desc: "Personalized milestone-based development roadmap with practical tasks and timelines.",
              icon: Compass,
              href: isOnboardingComplete ? "#career-roadmap-section" : "/onboarding",
              status: isOnboardingComplete ? "Ready" : "Step 4",
            },
            {
              title: "Job Discovery",
              desc: "Search real civilian job openings across India aggregated live from Jooble and Adzuna.",
              icon: Briefcase,
              href: isOnboardingComplete ? "#job-discovery-section" : "/onboarding",
              status: isOnboardingComplete ? "Ready" : "Step 5",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-xl p-5 border flex flex-col justify-between transition-all hover:shadow-md"
                style={{ borderColor: "#E8EDF3" }}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: "#F5F7FA" }}
                    >
                      <Icon size={20} style={{ color: "#142B45" }} />
                    </div>
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider rounded px-2 py-0.5"
                      style={{ backgroundColor: "#F5F7FA", color: "#C5A059" }}
                    >
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold mb-1.5" style={{ color: "#142B45" }}>
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "#456789" }}>
                    {item.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                    style={{ color: "#142B45" }}
                  >
                    Launch Module
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Account Details */}
      <div
        className="bg-white rounded-2xl p-6 border shadow-xs"
        style={{ borderColor: "#E8EDF3" }}
      >
        <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "#142B45" }}>
          Security & Account Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="flex items-start gap-3">
            <Mail size={16} className="shrink-0 mt-0.5" style={{ color: "#456789" }} />
            <div>
              <p className="font-semibold" style={{ color: "#142B45" }}>
                Primary Email
              </p>
              <p className="text-gray-600 mt-0.5">{user.email}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {isEmailConfirmed ? "Confirmed address" : "Verification link sent"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <UserCheck size={16} className="shrink-0 mt-0.5" style={{ color: "#456789" }} />
            <div>
              <p className="font-semibold" style={{ color: "#142B45" }}>
                Authentication Provider
              </p>
              <p className="text-gray-600 mt-0.5 capitalize">
                {user.app_metadata?.provider || "Supabase Email/Password"}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">SSR Cookie Session Managed</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck size={16} className="shrink-0 mt-0.5" style={{ color: "#456789" }} />
            <div>
              <p className="font-semibold" style={{ color: "#142B45" }}>
                User Identifier
              </p>
              <p className="text-gray-600 font-mono text-[11px] mt-0.5 truncate max-w-[200px]">
                {user.id}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">Encrypted Unique Record</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
