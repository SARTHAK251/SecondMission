"use client";

import React from "react";
import { User, Phone, MapPin, AlertCircle } from "lucide-react";
import type { OnboardingFormData } from "@/types/onboarding";

interface Step1Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
  errors: Record<string, string>;
}

export default function Step1PersonalInfo({
  formData,
  updateFormData,
  errors,
}: Step1Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight" style={{ color: "#344536" }}>
          Personal Information
        </h2>
        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
          Provide your preferred contact details and civilian location. Employers and mentorship
          partners use this to coordinate interviews and localized opportunities.
        </p>
      </div>

      <div className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="full_name"
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: "#344536" }}
          >
            Full Legal or Preferred Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <User size={16} />
            </div>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => updateFormData({ full_name: e.target.value })}
              placeholder="e.g. Marcus Johnson"
              className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                errors.full_name ? "border-red-400 bg-red-50/30" : "border-[#E8EAE6] bg-white"
              }`}
              style={{ color: "#252A25" }}
            />
          </div>
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.full_name}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="phone"
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: "#344536" }}
          >
            Contact Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Phone size={16} />
            </div>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => updateFormData({ phone: e.target.value })}
              placeholder="e.g. (555) 234-5678"
              className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                errors.phone ? "border-red-400 bg-red-50/30" : "border-[#E8EAE6] bg-white"
              }`}
              style={{ color: "#252A25" }}
            />
          </div>
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.phone}
            </p>
          )}
          <p className="mt-1 text-[11px] text-gray-400">
            Used only for verified interview scheduling notifications.
          </p>
        </div>

        {/* Current Location */}
        <div>
          <label
            htmlFor="location"
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: "#344536" }}
          >
            Current City & State / Base <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <MapPin size={16} />
            </div>
            <input
              id="location"
              name="location"
              type="text"
              required
              value={formData.location}
              onChange={(e) => updateFormData({ location: e.target.value })}
              placeholder="e.g. San Antonio, TX or Fort Cavazos, TX"
              className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                errors.location ? "border-red-400 bg-red-50/30" : "border-[#E8EAE6] bg-white"
              }`}
              style={{ color: "#252A25" }}
            />
          </div>
          {errors.location && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.location}
            </p>
          )}
          <p className="mt-1 text-[11px] text-gray-400">
            Where you currently reside or are stationed prior to separation.
          </p>
        </div>
      </div>
    </div>
  );
}
