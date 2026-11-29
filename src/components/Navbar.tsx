"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Career Opportunities", href: "#features" },
  { label: "About", href: "#impact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <>
      {/* Scroll anchor at page top */}
      <div id="top" className="absolute top-0" aria-hidden="true" />

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-sm shadow-sm"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-6">

            {/* Logo */}
            <Link
              href="#top"
              className="shrink-0 text-xl font-bold tracking-tight"
              style={{ color: "#344536" }}
              onClick={closeMenu}
            >
              Second<span style={{ color: "#4B6043" }}>Mission</span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-7 flex-1 justify-center">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium transition-colors duration-200"
                  style={{ color: "#747B73" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#344536")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#747B73")}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3 shrink-0">
              <Link
                href="/login"
                className="text-sm font-medium px-4 py-2 rounded-md transition-colors duration-200 hover:bg-[#FAFAF7]"
                style={{ color: "#344536" }}
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold px-5 py-2 rounded-md text-white transition-opacity duration-200 hover:opacity-90"
                style={{ backgroundColor: "#344536" }}
              >
                Get Started
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-md"
              style={{ color: "#344536" }}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 shadow-md">
            <nav className="flex flex-col px-6 py-4 gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium py-2.5 border-b border-gray-50 last:border-0"
                  style={{ color: "#252A25" }}
                  onClick={closeMenu}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 pt-3 mt-1">
                <Link
                  href="/login"
                  className="text-sm font-medium text-center py-2.5 rounded-md border"
                  style={{ color: "#344536", borderColor: "#344536" }}
                  onClick={closeMenu}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold text-center py-2.5 rounded-md text-white"
                  style={{ backgroundColor: "#344536" }}
                  onClick={closeMenu}
                >
                  Get Started
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
