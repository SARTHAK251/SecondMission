"use client";

import { motion, type Variants, type Easing } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ChevronRight, ArrowRightLeft, FileCheck2, Sparkles } from "lucide-react";

const EASE: Easing = "easeOut";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.12, ease: EASE },
  }),
};

// ─── Skill mapping data ──────────────────────────────────────────────────────
const SKILL_ROWS = [
  {
    military: "Squad Leader",
    civilian: "Operations Manager",
    tags: ["Leadership", "Planning"],
    pct: 93,
  },
  {
    military: "Logistics NCO",
    civilian: "Supply Chain Analyst",
    tags: ["Procurement", "Inventory"],
    pct: 88,
  },
  {
    military: "Signals Officer",
    civilian: "IT Systems Engineer",
    tags: ["Networks", "Security"],
    pct: 85,
  },
  {
    military: "Medic / Combat Paramedic",
    civilian: "Emergency Care Practitioner",
    tags: ["Clinical", "Triage"],
    pct: 91,
  },
];

const CAREER_CARDS = [
  {
    role: "Operations Manager",
    industry: "Consulting",
    level: "Mid–Senior",
    match: 93,
  },
  {
    role: "Project Lead",
    industry: "Technology",
    level: "Mid-Level",
    match: 89,
  },
  {
    role: "Risk Analyst",
    industry: "Finance",
    level: "Entry–Mid",
    match: 84,
  },
];

export default function Hero() {
  return (
    <section
      className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28"
      style={{ backgroundColor: "#F5F7FA" }}
    >
      {/* Very subtle top vignette */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-64 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 100% 100% at 60% 0%, #142B45 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-10 xl:gap-16 items-center">

          {/* ── Left: copy ─────────────────────────────────────────────── */}
          <div className="max-w-xl w-full">
            {/* Badge */}
            <motion.div
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide mb-7"
              style={{ backgroundColor: "#142B45", color: "#C5A059" }}
            >
              AI-Powered Career Transition Platform
              <ChevronRight size={12} />
            </motion.div>

            <motion.h1
              custom={1}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="text-4xl md:text-5xl lg:text-[3.1rem] font-bold leading-[1.13] tracking-tight"
              style={{ color: "#142B45" }}
            >
              Your Service Built Skills.{" "}
              <span style={{ color: "#C5A059" }}>
                Let&apos;s Build Your Next Mission.
              </span>
            </motion.h1>

            <motion.p
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-6 text-lg leading-relaxed"
              style={{ color: "#456789" }}
            >
              Transform your military experience into civilian career
              opportunities with AI-powered skill translation, professional
              resumes and personalised career pathways.
            </motion.p>

            <motion.div
              custom={3}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-10 flex flex-col sm:flex-row gap-4"
            >
              <Link
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90"
                style={{ backgroundColor: "#142B45" }}
              >
                Start Your Journey
                <ArrowRight size={16} />
              </Link>
              <Link
                href="#features"
                className="inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition-all duration-200 border"
                style={{
                  color: "#142B45",
                  borderColor: "#142B45",
                  backgroundColor: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#142B45";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "#142B45";
                }}
              >
                Explore Opportunities
              </Link>
            </motion.div>

            {/* Feature pills */}
            <motion.div
              custom={4}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {[
                { icon: Sparkles, label: "AI Skill Translation" },
                { icon: FileCheck2, label: "Smart Resume Builder" },
                { icon: ArrowRightLeft, label: "Career Matching" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <Icon size={13} style={{ color: "#C5A059" }} strokeWidth={2} />
                  <span className="text-xs font-medium" style={{ color: "#456789" }}>
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: dashboard ───────────────────────────────────────── */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="w-full flex justify-center lg:justify-end"
          >
            <DashboardPreview />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ─── Dashboard preview component ─────────────────────────────────────────────
function DashboardPreview() {
  return (
    <div className="relative w-full max-w-[26rem]">

      {/* Soft shadow ring behind the card */}
      <div
        className="absolute inset-0 rounded-3xl translate-y-3 scale-[0.97] opacity-20 blur-xl"
        style={{ backgroundColor: "#142B45" }}
      />

      {/* Main panel */}
      <div
        className="relative rounded-2xl shadow-2xl overflow-hidden border"
        style={{ backgroundColor: "#142B45", borderColor: "#1e3f61" }}
      >
        {/* Panel header bar */}
        <div
          className="flex items-center justify-between px-5 py-3.5 border-b"
          style={{ borderColor: "#1e3f61", backgroundColor: "#0f2135" }}
        >
          <div className="flex items-center gap-2">
            {/* Traffic-light dots */}
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ff5f57" }} />
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#febc2e" }} />
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#28c840" }} />
          </div>
          <span className="text-[10px] font-medium tracking-wide" style={{ color: "#4a7a9b" }}>
            SecondMission — Profile Dashboard
          </span>
          <div
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: "#1a3450", color: "#7ecba1" }}
          >
            Active
          </div>
        </div>

        <div className="p-5 space-y-4">

          {/* Profile row */}
          <div
            className="flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ backgroundColor: "#1a3450" }}
          >
            <div
              className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: "#C5A059", color: "#142B45" }}
            >
              MJ
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-sm leading-tight">
                Marcus Johnson
              </p>
              <p className="text-xs truncate" style={{ color: "#6b9ab8" }}>
                U.S. Army · Staff Sergeant · 8 Years Service
              </p>
            </div>
            <div
              className="ml-auto shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold"
              style={{ backgroundColor: "#0f2135", color: "#7ecba1" }}
            >
              Profile Ready
            </div>
          </div>

          {/* AI Skill Translation */}
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: "#1a3450" }}
          >
            {/* Section label */}
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#C5A059" }}>
                AI Skill Translation
              </p>
              <span
                className="text-[9px] font-medium rounded px-1.5 py-0.5"
                style={{ backgroundColor: "#0f2135", color: "#4a7a9b" }}
              >
                Illustrative demo data
              </span>
            </div>

            {/* Column headers */}
            <div className="grid grid-cols-[1fr_auto_1fr] gap-2 mb-2 px-1">
              <span className="text-[10px] font-medium" style={{ color: "#4a7a9b" }}>
                Military Role
              </span>
              <span className="w-5" />
              <span className="text-[10px] font-medium text-right" style={{ color: "#4a7a9b" }}>
                Civilian Equivalent
              </span>
            </div>

            {/* Skill rows */}
            <div className="space-y-3">
              {SKILL_ROWS.map((row) => (
                <div key={row.military}>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 mb-1">
                    <span className="text-[11px] font-medium text-white truncate">
                      {row.military}
                    </span>
                    <ArrowRightLeft
                      size={11}
                      strokeWidth={2}
                      style={{ color: "#C5A059" }}
                      className="shrink-0"
                    />
                    <span
                      className="text-[11px] font-medium text-right truncate"
                      style={{ color: "#C5A059" }}
                    >
                      {row.civilian}
                    </span>
                  </div>
                  {/* Match bar */}
                  <div
                    className="h-1 rounded-full overflow-hidden"
                    style={{ backgroundColor: "#0f2135" }}
                  >
                    <div
                      className="h-1 rounded-full"
                      style={{
                        width: `${row.pct}%`,
                        backgroundColor: "#C5A059",
                        opacity: 0.75,
                      }}
                    />
                  </div>
                  {/* Skill tags */}
                  <div className="flex gap-1 mt-1">
                    {row.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] rounded px-1.5 py-0.5"
                        style={{ backgroundColor: "#142B45", color: "#6b9ab8" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Career Recommendations */}
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: "#1a3450" }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#C5A059" }}>
                Career Recommendations
              </p>
              <span
                className="text-[9px] font-medium rounded px-1.5 py-0.5"
                style={{ backgroundColor: "#0f2135", color: "#4a7a9b" }}
              >
                Illustrative demo data
              </span>
            </div>

            <div className="space-y-2">
              {CAREER_CARDS.map((card) => (
                <div
                  key={card.role}
                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5"
                  style={{ backgroundColor: "#142B45" }}
                >
                  <div className="min-w-0">
                    <p className="text-white text-[11px] font-semibold leading-tight truncate">
                      {card.role}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color: "#4a7a9b" }}>
                      {card.industry} · {card.level}
                    </p>
                  </div>
                  <div
                    className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{ backgroundColor: "#0f2135", color: "#C5A059" }}
                  >
                    {card.match}%
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Floating badge — Resume Generated */}
      <div
        className="absolute -bottom-3 -left-3 rounded-xl px-4 py-2.5 shadow-xl border"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "#e8edf3",
        }}
      >
        <div className="flex items-center gap-2">
          <FileCheck2 size={14} style={{ color: "#142B45" }} strokeWidth={2} />
          <div>
            <p className="text-xs font-semibold leading-tight" style={{ color: "#142B45" }}>
              Resume Generated
            </p>
            <p className="text-[10px]" style={{ color: "#456789" }}>
              ATS-optimised · Ready to export
            </p>
          </div>
        </div>
      </div>

      {/* Floating badge — top right */}
      <div
        className="absolute -top-3 -right-3 rounded-xl px-3 py-2 shadow-xl border"
        style={{ backgroundColor: "#ffffff", borderColor: "#e8edf3" }}
      >
        <div className="flex items-center gap-1.5">
          <Sparkles size={12} style={{ color: "#C5A059" }} />
          <p className="text-[10px] font-semibold" style={{ color: "#142B45" }}>
            AI Analysis Complete
          </p>
        </div>
      </div>
    </div>
  );
}
