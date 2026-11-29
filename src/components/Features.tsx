"use client";

import { motion } from "framer-motion";
import {
  BrainCircuit,
  FileText,
  Target,
  Network,
  BookOpen,
  Users,
  type LucideIcon,
} from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  accent: string;
}

const FEATURES: Feature[] = [
  {
    icon: BrainCircuit,
    title: "AI Skill Translation",
    description:
      "Our AI engine analyses your military occupational specialties and maps them to civilian job titles and competencies recognised by employers.",
    accent: "#4B6043",
  },
  {
    icon: FileText,
    title: "Smart Resume Builder",
    description:
      "Generate polished, ATS-compatible resumes from your service history. Civilian-ready language, structured for interview success.",
    accent: "#747B73",
  },
  {
    icon: Target,
    title: "Career Recommendations",
    description:
      "Receive a personalised list of career paths ranked by alignment with your skills, interests and the current hiring market.",
    accent: "#87977A",
  },
  {
    icon: Network,
    title: "Employer Network",
    description:
      "Connect with a curated network of veteran-committed employers who actively seek candidates with your background and training.",
    accent: "#4B6043",
  },
  {
    icon: BookOpen,
    title: "Training Pathways",
    description:
      "Identify skill gaps and access recommended certifications, courses and programmes to close them efficiently.",
    accent: "#747B73",
  },
  {
    icon: Users,
    title: "Veteran Mentorship",
    description:
      "Get paired with veterans who have already made successful transitions into your target industry for guidance and support.",
    accent: "#87977A",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="py-24"
      style={{ backgroundColor: "#FAFAF7" }}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">

        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold uppercase tracking-widest mb-3"
            style={{ color: "#4B6043" }}
          >
            Platform Features
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-3xl md:text-4xl font-bold"
            style={{ color: "#344536" }}
          >
            Everything You Need to Transition with Confidence
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="mt-4 text-base leading-relaxed"
            style={{ color: "#747B73" }}
          >
            SecondMission combines intelligent technology with a veteran-first
            approach to give you the tools your next chapter deserves.
          </motion.p>
        </div>

        {/* Feature cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.48, delay: i * 0.08 }}
                whileHover={{ y: -3 }}
                className="group rounded-2xl p-7 bg-white border flex flex-col transition-shadow duration-300 hover:shadow-lg cursor-default"
                style={{ borderColor: "#E8EAE6" }}
              >
                {/* Accent bar */}
                <div
                  className="h-0.5 w-8 rounded-full mb-5 transition-all duration-300 group-hover:w-14"
                  style={{ backgroundColor: feature.accent }}
                />

                {/* Icon */}
                <div
                  className="inline-flex items-center justify-center h-12 w-12 rounded-xl mb-5 transition-colors duration-300 group-hover:opacity-90"
                  style={{ backgroundColor: "#344536" }}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.6}
                    style={{ color: feature.accent }}
                  />
                </div>

                <h3
                  className="text-base font-semibold mb-2"
                  style={{ color: "#344536" }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "#747B73" }}
                >
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
