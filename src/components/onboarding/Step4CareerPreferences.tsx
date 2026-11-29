"use client";

import React, { useState } from "react";
import { Building2, Compass, MapPin, Plus, X, AlertCircle } from "lucide-react";
import {
  POPULAR_INDUSTRIES,
  POPULAR_ROLES,
  type OnboardingFormData,
} from "@/types/onboarding";

interface Step4Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
  errors: Record<string, string>;
}

export default function Step4CareerPreferences({
  formData,
  updateFormData,
  errors,
}: Step4Props) {
  const [customRole, setCustomRole] = useState("");

  const toggleIndustry = (industry: string) => {
    if (formData.preferred_industries.includes(industry)) {
      updateFormData({
        preferred_industries: formData.preferred_industries.filter((i) => i !== industry),
      });
    } else {
      updateFormData({
        preferred_industries: [...formData.preferred_industries, industry],
      });
    }
  };

  const addRole = (role: string) => {
    const trimmed = role.trim();
    if (!trimmed) return;
    if (formData.preferred_roles.includes(trimmed)) return;
    updateFormData({
      preferred_roles: [...formData.preferred_roles, trimmed],
    });
    setCustomRole("");
  };

  const removeRole = (roleToRemove: string) => {
    updateFormData({
      preferred_roles: formData.preferred_roles.filter((r) => r !== roleToRemove),
    });
  };

  const handleCustomRoleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addRole(customRole);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight" style={{ color: "#344536" }}>
          Target Career Preferences
        </h2>
        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
          Define the industries, leadership roles, and geographic flexibility you are targeting in
          the civilian job market.
        </p>
      </div>

      <div className="space-y-5">
        {/* Preferred Industries */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#344536" }}>
            Target Industries (Select 1 or more) <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500 mb-2.5">
            Click to select the sectors where you want SecondMission to match opportunities.
          </p>

          {/* Display all canonical industries plus any previously saved custom/legacy selections */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              ...POPULAR_INDUSTRIES,
              ...formData.preferred_industries.filter((i) => !POPULAR_INDUSTRIES.includes(i)),
            ].map((industry) => {
              const isSelected = formData.preferred_industries.includes(industry);
              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() => toggleIndustry(industry)}
                  className={`p-2.5 rounded-xl border text-xs font-medium text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? "border-[#344536] bg-[#344536] text-white shadow-xs"
                      : "border-[#E8EAE6] bg-white text-[#252A25] hover:border-[#344536]"
                  }`}
                >
                  <span className="truncate">{industry}</span>
                  <span
                    className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ml-1.5 ${
                      isSelected ? "bg-[#4B6043] text-[#344536] font-bold" : "border border-gray-300"
                    }`}
                  >
                    {isSelected ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
          {errors.preferred_industries && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.preferred_industries}
            </p>
          )}
        </div>

        {/* Preferred Roles */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#344536" }}>
            Target Role Titles & Functions <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Select suggested job titles or add custom civilian titles.
          </p>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {POPULAR_ROLES.map((role) => {
              const isSelected = formData.preferred_roles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => (isSelected ? removeRole(role) : addRole(role))}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    isSelected
                      ? "bg-[#344536] text-[#B8C4B0] border-[#344536] font-semibold"
                      : "bg-[#FAFAF7] text-[#747B73] border-[#E8EAE6] hover:border-[#344536]"
                  }`}
                >
                  {isSelected ? "✓ " : "+ "}
                  {role}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              onKeyDown={handleCustomRoleKeyDown}
              placeholder="e.g. Chief of Staff, Fleet Supervisor, DevOps Engineer..."
              className="flex-1 px-3.5 py-2 rounded-lg border border-[#E8EAE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#344536] bg-white"
              style={{ color: "#252A25" }}
            />
            <button
              type="button"
              onClick={() => addRole(customRole)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#344536" }}
            >
              <Plus size={14} />
              Add
            </button>
          </div>

          {errors.preferred_roles && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.preferred_roles}
            </p>
          )}

          {formData.preferred_roles.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                Target Roles ({formData.preferred_roles.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {formData.preferred_roles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border"
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E8EAE6",
                      color: "#344536",
                    }}
                  >
                    <span>{role}</span>
                    <button
                      type="button"
                      onClick={() => removeRole(role)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      aria-label={`Remove ${role}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Target Location / Flexibility */}
        <div>
          <label
            htmlFor="preferred_location"
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: "#344536" }}
          >
            Target Location & Work Arrangement <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <MapPin size={16} />
            </div>
            <input
              id="preferred_location"
              name="preferred_location"
              type="text"
              required
              value={formData.preferred_location}
              onChange={(e) => updateFormData({ preferred_location: e.target.value })}
              placeholder="e.g. Washington, DC / Remote / Open to Relocation"
              className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                errors.preferred_location
                  ? "border-red-400 bg-red-50/30"
                  : "border-[#E8EAE6] bg-white"
              }`}
              style={{ color: "#252A25" }}
            />
          </div>
          {errors.preferred_location && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.preferred_location}
            </p>
          )}
          <p className="mt-1 text-[11px] text-gray-400">
            Specify cities, states, or if you prefer 100% remote work.
          </p>
        </div>
      </div>
    </div>
  );
}
