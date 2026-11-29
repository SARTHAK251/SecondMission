"use client";

import React from "react";
import { ShieldAlert, Award, Clock, Briefcase, AlertCircle } from "lucide-react";
import { SERVICE_CATEGORIES, type OnboardingFormData } from "@/types/onboarding";

interface Step2Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
  errors: Record<string, string>;
}

export default function Step2ServiceBackground({
  formData,
  updateFormData,
  errors,
}: Step2Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight" style={{ color: "#142B45" }}>
          Service Background
        </h2>
        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
          Help our AI engine understand the scope, technical discipline, and operational maturity of
          your military career.
        </p>
      </div>

      {/* Security notice banner */}
      <div
        className="rounded-xl p-4 border flex items-start gap-3"
        style={{
          backgroundColor: "#FFFBEB",
          borderColor: "#FDE68A",
          color: "#92400E",
        }}
      >
        <ShieldAlert size={20} className="shrink-0 mt-0.5 text-amber-600" />
        <div className="text-xs leading-relaxed">
          <p className="font-bold uppercase tracking-wider text-[11px] mb-0.5 text-amber-900">
            Security & Compliance Reminder
          </p>
          <p>
            SecondMission operates in accordance with standard OPSEC guidelines.{" "}
            <strong>Do not enter classified or sensitive defense information</strong>. Summarize
            your duties using standard civilian management, logistics, engineering, or operations
            terminology (e.g., equipment value, team size, process improvement).
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Years of Service */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="years_of_service"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#142B45" }}
            >
              Years of Active / Reserve Service <span className="text-red-500">*</span>
            </label>
            <span
              className="text-xs font-bold px-2.5 py-0.5 rounded-md"
              style={{ backgroundColor: "#F5F7FA", color: "#142B45" }}
            >
              {formData.years_of_service} {Number(formData.years_of_service) === 1 ? "Year" : "Years"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <input
              id="years_of_service_range"
              type="range"
              min="0"
              max="40"
              step="1"
              value={formData.years_of_service}
              onChange={(e) =>
                updateFormData({ years_of_service: Math.max(0, parseInt(e.target.value) || 0) })
              }
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#142B45]"
            />
            <div className="relative w-24 shrink-0">
              <input
                id="years_of_service"
                name="years_of_service"
                type="number"
                min="0"
                max="50"
                required
                value={formData.years_of_service}
                onChange={(e) =>
                  updateFormData({ years_of_service: Math.max(0, parseInt(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 text-center rounded-lg border text-sm font-semibold border-[#DCE4EF] focus:outline-none focus:ring-2 focus:ring-[#142B45]"
                style={{ color: "#142B45" }}
              />
            </div>
          </div>
          {errors.years_of_service && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.years_of_service}
            </p>
          )}
        </div>

        {/* Broad Service Category */}
        <div>
          <label
            htmlFor="service_category"
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: "#142B45" }}
          >
            Broad Service Field / Occupational Category <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="service_category"
              name="service_category"
              required
              value={formData.service_category}
              onChange={(e) => updateFormData({ service_category: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 bg-white cursor-pointer ${
                errors.service_category ? "border-red-400 bg-red-50/30" : "border-[#DCE4EF]"
              }`}
              style={{ color: formData.service_category ? "#202B38" : "#9CA3AF" }}
            >
              <option value="" disabled>
                Select your primary occupational field...
              </option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category} style={{ color: "#202B38" }}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          {errors.service_category && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.service_category}
            </p>
          )}
        </div>

        {/* Non-sensitive Responsibilities */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="responsibilities"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#142B45" }}
            >
              Core Responsibilities & Leadership Scope <span className="text-red-500">*</span>
            </label>
            <span className="text-[11px] text-gray-400">
              {formData.responsibilities.length} characters (min 30)
            </span>
          </div>
          <textarea
            id="responsibilities"
            name="responsibilities"
            rows={4}
            required
            value={formData.responsibilities}
            onChange={(e) => updateFormData({ responsibilities: e.target.value })}
            placeholder="e.g. Led a team of 14 personnel in communication system maintenance, inventory control across $8M in unit assets, and coordinated cross-functional daily training drills with zero safety incidents."
            className={`w-full p-3 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
              errors.responsibilities ? "border-red-400 bg-red-50/30" : "border-[#DCE4EF] bg-white"
            }`}
            style={{ color: "#202B38" }}
          />
          {errors.responsibilities && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.responsibilities}
            </p>
          )}
          <p className="mt-1 text-[11px] text-gray-500">
            Tip: Include metrics such as team size, budget or equipment value managed, and notable
            process improvements.
          </p>
        </div>
      </div>
    </div>
  );
}
