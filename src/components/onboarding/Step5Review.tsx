"use client";

import React, { useState } from "react";
import {
  User,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Edit2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { OnboardingFormData } from "@/types/onboarding";

interface Step5Props {
  formData: OnboardingFormData;
  goToStep: (step: number) => void;
  isSubmitting: boolean;
  securityConfirmed?: boolean;
  setSecurityConfirmed?: (confirmed: boolean) => void;
}

export default function Step5Review({
  formData,
  goToStep,
  isSubmitting,
  securityConfirmed: controlledSecurityConfirmed,
  setSecurityConfirmed: controlledSetSecurityConfirmed,
}: Step5Props) {
  const [localSecurityConfirmed, setLocalSecurityConfirmed] = useState(false);

  const isConfirmed =
    controlledSecurityConfirmed !== undefined
      ? controlledSecurityConfirmed
      : localSecurityConfirmed;

  const handleToggle = (checked: boolean) => {
    if (controlledSetSecurityConfirmed) {
      controlledSetSecurityConfirmed(checked);
    } else {
      setLocalSecurityConfirmed(checked);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight" style={{ color: "#344536" }}>
          Review Your Veteran Profile
        </h2>
        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
          Verify all information before final submission. Once completed, your profile will be
          formatted for AI skill translation and civilian career pathway matching.
        </p>
      </div>

      <div className="space-y-4">
        {/* Card 1: Personal Info */}
        <div className="bg-white rounded-xl p-4 border border-[#E8EAE6] shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div
                className="h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: "#FAFAF7", color: "#344536" }}
              >
                1
              </div>
              <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
                Personal Information
              </h3>
            </div>
            <button
              type="button"
              onClick={() => goToStep(1)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: "#747B73" }}
            >
              <Edit2 size={12} />
              Edit
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-gray-400 block text-[11px]">Full Name</span>
              <span className="font-semibold" style={{ color: "#252A25" }}>
                {formData.full_name || "—"}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block text-[11px]">Phone</span>
              <span className="font-semibold" style={{ color: "#252A25" }}>
                {formData.phone || "—"}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block text-[11px]">Current Location</span>
              <span className="font-semibold" style={{ color: "#252A25" }}>
                {formData.location || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Service Background */}
        <div className="bg-white rounded-xl p-4 border border-[#E8EAE6] shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div
                className="h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: "#FAFAF7", color: "#344536" }}
              >
                2
              </div>
              <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
                Service Background
              </h3>
            </div>
            <button
              type="button"
              onClick={() => goToStep(2)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: "#747B73" }}
            >
              <Edit2 size={12} />
              Edit
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-gray-400 block text-[11px]">Years of Service</span>
                <span className="font-semibold" style={{ color: "#252A25" }}>
                  {formData.years_of_service} {Number(formData.years_of_service) === 1 ? "Year" : "Years"}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block text-[11px]">Service Field</span>
                <span className="font-semibold" style={{ color: "#252A25" }}>
                  {formData.service_category || "—"}
                </span>
              </div>
            </div>
            <div>
              <span className="text-gray-400 block text-[11px]">Core Responsibilities</span>
              <p
                className="mt-0.5 leading-relaxed bg-[#FAFAF7] p-2.5 rounded-lg text-gray-700"
                style={{ whiteSpace: "pre-wrap" }}
              >
                {formData.responsibilities || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Card 3: Education */}
        <div className="bg-white rounded-xl p-4 border border-[#E8EAE6] shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div
                className="h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: "#FAFAF7", color: "#344536" }}
              >
                3
              </div>
              <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
                Education & Credentials
              </h3>
            </div>
            <button
              type="button"
              onClick={() => goToStep(3)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: "#747B73" }}
            >
              <Edit2 size={12} />
              Edit
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-gray-400 block text-[11px]">Highest Education</span>
              <span className="font-semibold" style={{ color: "#252A25" }}>
                {formData.highest_qualification || "—"}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block text-[11px]">Certifications</span>
              {formData.certifications.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {formData.certifications.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-medium text-[11px]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-gray-400 italic">None listed</span>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Career Preferences */}
        <div className="bg-white rounded-xl p-4 border border-[#E8EAE6] shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div
                className="h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: "#FAFAF7", color: "#344536" }}
              >
                4
              </div>
              <h3 className="text-sm font-bold" style={{ color: "#344536" }}>
                Career Preferences
              </h3>
            </div>
            <button
              type="button"
              onClick={() => goToStep(4)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: "#747B73" }}
            >
              <Edit2 size={12} />
              Edit
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-gray-400 block text-[11px]">Target Industries</span>
              {formData.preferred_industries.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {formData.preferred_industries.map((ind) => (
                    <span
                      key={ind}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium"
                      style={{ backgroundColor: "#344536", color: "#FFFFFF" }}
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-gray-400 italic">None selected</span>
              )}
            </div>
            <div>
              <span className="text-gray-400 block text-[11px]">Target Roles</span>
              {formData.preferred_roles.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {formData.preferred_roles.map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded-md bg-[#F5F6F3] text-[#344536] border border-[#D6DCD2] font-medium text-[11px]"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-gray-400 italic">None selected</span>
              )}
            </div>
            <div>
              <span className="text-gray-400 block text-[11px]">Target Location & Style</span>
              <span className="font-semibold" style={{ color: "#252A25" }}>
                {formData.preferred_location || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Security / OPSEC Final Check */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={isConfirmed}
              onChange={(e) => handleToggle(e.target.checked)}
              disabled={isSubmitting}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-[#344536] cursor-pointer"
            />
            <span className="text-xs text-gray-700 leading-relaxed select-none">
              I certify that all details provided are strictly <strong>unclassified</strong> and
              approved for civilian career matching, resume formulation, and corporate employer review.
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
