"use client";

import Link from "next/link";

const NAV_COLS = [
  {
    heading: "Platform",
    links: [
      { label: "How It Works", href: "#how-it-works" },
      { label: "AI Skill Translation", href: "#features" },
      { label: "Resume Builder", href: "#features" },
      { label: "Career Recommendations", href: "#features" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#impact" },
      { label: "For Employers", href: "#" },
      { label: "Mentorship", href: "#" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Contact", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer style={{ backgroundColor: "#0f2135" }}>
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div>
            <Link href="#" className="inline-block mb-4">
              <span
                className="text-xl font-bold tracking-tight"
                style={{ color: "#ffffff" }}
              >
                Second
                <span style={{ color: "#C5A059" }}>Mission</span>
              </span>
            </Link>
            <p
              className="text-sm leading-relaxed max-w-xs"
              style={{ color: "#6b8fa8" }}
            >
              An AI-powered career transition platform built to help military
              veterans find meaningful civilian employment.
            </p>
          </div>

          {/* Nav columns */}
          {NAV_COLS.map((col) => (
            <div key={col.heading}>
              <p
                className="text-xs font-semibold uppercase tracking-widest mb-4"
                style={{ color: "#C5A059" }}
              >
                {col.heading}
              </p>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm transition-colors duration-200 hover:text-white"
                      style={{ color: "#6b8fa8" }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4"
          style={{ borderColor: "#1e3f61" }}
        >
          <p className="text-xs" style={{ color: "#6b8fa8" }}>
            © 2026 SecondMission. All rights reserved.
          </p>
          <div className="flex gap-6">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map(
              (item) => (
                <Link
                  key={item}
                  href="#"
                  className="text-xs transition-colors duration-200 hover:text-white"
                  style={{ color: "#6b8fa8" }}
                >
                  {item}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
