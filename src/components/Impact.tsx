"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const PILLARS = [
  {
    title: "Bridging the Translation Gap",
    body: "Military service develops world-class competencies in leadership, logistics, operations and decision-making under pressure. SecondMission's AI closes the communication gap between military language and the vocabulary employers understand.",
  },
  {
    title: "Personalised, Not Generic",
    body: "Every veteran's path is unique. Rather than offering a one-size-fits-all approach, the platform tailors skill mapping, resume content and career recommendations to your specific service history, role and goals.",
  },
  {
    title: "Built for the Long Term",
    body: "The transition from military to civilian life is a journey, not a single event. SecondMission supports veterans at every stage — from the initial skills audit through to job placement and ongoing career development.",
  },
];

export default function Impact() {
  return (
    <section
      id="impact"
      className="py-24"
      style={{ backgroundColor: "#142B45" }}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left: headline + CTA */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-xs font-semibold uppercase tracking-widest mb-4"
              style={{ color: "#C5A059" }}
            >
              Our Mission
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-3xl md:text-4xl font-bold leading-snug mb-6"
              style={{ color: "#ffffff" }}
            >
              Helping Veterans Navigate the Civilian Workforce
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="text-base leading-relaxed mb-8"
              style={{ color: "#8dafc7" }}
            >
              Leaving military service is one of the most significant
              transitions a person can make. The skills veterans bring to
              civilian workplaces — discipline, adaptability, teamwork and
              mission focus — are genuinely valuable. Yet the transition
              process remains unnecessarily difficult.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base leading-relaxed mb-10"
              style={{ color: "#8dafc7" }}
            >
              SecondMission exists to change that. By combining AI-driven
              skill analysis, structured career guidance and connections to
              veteran-committed employers, the platform gives service members
              a clear, confident path into civilian employment.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.26 }}
            >
              <Link
                href="#"
                className="inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition-opacity duration-200 hover:opacity-90"
                style={{ backgroundColor: "#C5A059", color: "#142B45" }}
              >
                Start Your Journey
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>

          {/* Right: pillar cards */}
          <div className="flex flex-col gap-5">
            {PILLARS.map((pillar, i) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-2xl p-6 border"
                style={{ borderColor: "#1e3f61", backgroundColor: "#1a3450" }}
              >
                <div
                  className="h-0.5 w-8 rounded-full mb-4"
                  style={{ backgroundColor: "#C5A059" }}
                />
                <h3
                  className="text-base font-semibold mb-2"
                  style={{ color: "#ffffff" }}
                >
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#8dafc7" }}>
                  {pillar.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
