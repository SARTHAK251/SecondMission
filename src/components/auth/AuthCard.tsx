import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div
      className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8"
      style={{ backgroundColor: "#FAFAF7" }}
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Brand header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block group focus:outline-none">
            <span
              className="text-2xl font-bold tracking-tight"
              style={{ color: "#344536" }}
            >
              Second<span style={{ color: "#4B6043" }}>Mission</span>
            </span>
          </Link>
          <h1
            className="mt-4 text-2xl font-bold tracking-tight"
            style={{ color: "#344536" }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "#747B73" }}>
              {subtitle}
            </p>
          )}
        </div>

        {/* Card */}
        <div
          className="bg-white py-8 px-6 sm:px-10 shadow-sm rounded-2xl border"
          style={{ borderColor: "#E8EAE6" }}
        >
          {children}

          {footer && (
            <div
              className="mt-6 pt-6 border-t text-center text-sm"
              style={{ borderColor: "#E8EAE6", color: "#747B73" }}
            >
              {footer}
            </div>
          )}
        </div>

        {/* Trust badge */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs" style={{ color: "#747B73" }}>
          <ShieldCheck size={14} style={{ color: "#4B6043" }} />
          <span>Encrypted and secure military-grade data protection</span>
        </div>
      </div>
    </div>
  );
}
