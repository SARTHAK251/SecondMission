"use client";

import { motion } from "framer-motion";
import {
  ClipboardList,
  BrainCircuit,
  FileBadge,
  Compass,
  type LucideIcon,
} from "lucide-react";

interface Step {
  icon: LucideIcon;
  step: string;
  title: string;
  description: string;
  accentColor: string;
}

const STEPS: Step[] = [
  {
    icon: ClipboardList,
    step: "01",
    title: "Share Your Experience",
    description:
      "Tell us about your military service, roles, responsibilities and the skills you developed throughout your career.",
    accentColor: "#456789",
  },
  {
    icon: BrainCircuit,
    step: "02",
    title: "Discover Your Skills",
    description:
      "Our AI maps your military experience to in-demand civilian competencies, surfacing strengths you may not have known were transferable.",
    accentColor: "#C5A059",
  },
  {
    icon: FileBadge,
    step: "03",
    title: "Build Your Profile",
    description:
      "Generate an ATS-optimised resume and professional profile that communicates your value clearly to civilian employers.",
    accentColor: "#7ecba1",
  },
  {
    icon: Compass,
    step: "04",
    title: "Explore Opportunities",
    description:
      "Browse personalised career recommendations matched to your skill set, with pathways for roles you are ready for today.",
    accentColor: "#C5A059",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-24"
      style={{ backgroundColor: "#ffffff" }}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">

        {/* Section header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold uppercase tracking-widest mb-3"
            style={{ color: "#C5A059" }}
          >
            How It Works
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-3xl md:text-4xl font-bold"
            style={{ color: "#142B45" }}
          >
            Your Path to a Civilian Career
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="mt-4 text-base leading-relaxed"
            style={{ color: "#456789" }}
          >
            A straightforward four-step process designed to take you from your
            service record to your next career milestone.
          </motion.p>
        </div>

        {/* Steps grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="relative flex flex-col group cursor-default"
              >
                {/* Desktop connector arrow */}
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute top-[2.2rem] left-[calc(100%+0.5rem)] items-center z-10 w-6">
                    <div
                      className="h-px flex-1"
                      style={{ backgroundColor: "#dce4ef" }}
                    />
                    <div
                      className="border-t border-r w-2 h-2 rotate-45 -ml-1"
                      style={{ borderColor: "#dce4ef" }}
                    />
                  </div>
                )}

                <div
                  className="rounded-2xl p-6 h-full border flex flex-col transition-shadow duration-300 group-hover:shadow-lg"
                  style={{ borderColor: "#e8edf3", backgroundColor: "#F5F7FA" }}
                >
                  {/* Accent bar */}
                  <div
                    className="h-0.5 w-10 rounded-full mb-5"
                    style={{ backgroundColor: step.accentColor }}
                  />

                  {/* Icon + step number */}
                  <div className="flex items-start justify-between mb-5">
                    <div
                      className="inline-flex items-center justify-center h-12 w-12 rounded-xl transition-colors duration-300 group-hover:opacity-90"
                      style={{ backgroundColor: "#142B45" }}
                    >
                      <Icon
                        size={21}
                        strokeWidth={1.6}
                        style={{ color: step.accentColor }}
                      />
                    </div>
                    <span
                      className="text-4xl font-bold leading-none select-none tabular-nums"
                      style={{ color: "#dce4ef" }}
                    >
                      {step.step}
                    </span>
                  </div>

                  <h3
                    className="text-base font-semibold mb-2"
                    style={{ color: "#142B45" }}
                  >
                    {step.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "#456789" }}
                  >
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
