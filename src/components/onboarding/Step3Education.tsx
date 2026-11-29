"use client";

import React, { useState } from "react";
import { GraduationCap, Award, Plus, X, AlertCircle } from "lucide-react";
import {
  EDUCATION_QUALIFICATIONS,
  POPULAR_CERTIFICATIONS,
  type OnboardingFormData,
} from "@/types/onboarding";

interface Step3Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
  errors: Record<string, string>;
}

export default function Step3Education({
  formData,
  updateFormData,
  errors,
}: Step3Props) {
  const [customCert, setCustomCert] = useState("");

  const addCertification = (cert: string) => {
    const trimmed = cert.trim();
    if (!trimmed) return;
    if (formData.certifications.includes(trimmed)) return;
    updateFormData({
      certifications: [...formData.certifications, trimmed],
    });
    setCustomCert("");
  };

  const removeCertification = (certToRemove: string) => {
    updateFormData({
      certifications: formData.certifications.filter((c) => c !== certToRemove),
    });
  };

  const handleCustomCertKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCertification(customCert);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight" style={{ color: "#344536" }}>
          Education & Credentials
        </h2>
        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
          Your civilian degrees, military leadership schools, and technical certifications establish
          baseline qualification for enterprise and government roles.
        </p>
      </div>

      <div className="space-y-5">
        {/* Highest Qualification */}
        <div>
          <label
            htmlFor="highest_qualification"
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: "#344536" }}
          >
            Highest Level of Education <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="highest_qualification"
              name="highest_qualification"
              required
              value={formData.highest_qualification}
              onChange={(e) => updateFormData({ highest_qualification: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 bg-white cursor-pointer ${
                errors.highest_qualification
                  ? "border-red-400 bg-red-50/30"
                  : "border-[#E8EAE6]"
              }`}
              style={{ color: formData.highest_qualification ? "#252A25" : "#87977A" }}
            >
              <option value="" disabled>
                Select your highest education level...
              </option>
              {EDUCATION_QUALIFICATIONS.map((qual) => (
                <option key={qual} value={qual} style={{ color: "#252A25" }}>
                  {qual}
                </option>
              ))}
            </select>
          </div>
          {errors.highest_qualification && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.highest_qualification}
            </p>
          )}
        </div>

        {/* Certifications and Licensures */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#344536" }}>
            Professional Certifications & Licenses
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Select common certifications below or add your own specialized credentials.
          </p>

          {/* Quick Add Suggested Chips */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {POPULAR_CERTIFICATIONS.map((cert) => {
              const isSelected = formData.certifications.includes(cert);
              return (
                <button
                  key={cert}
                  type="button"
                  onClick={() =>
                    isSelected ? removeCertification(cert) : addCertification(cert)
                  }
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    isSelected
                      ? "bg-[#344536] text-[#4B6043] border-[#344536] font-semibold"
                      : "bg-[#FAFAF7] text-[#747B73] border-[#E8EAE6] hover:border-[#344536]"
                  }`}
                >
                  {isSelected ? "✓ " : "+ "}
                  {cert}
                </button>
              );
            })}
          </div>

          {/* Custom Certification Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={customCert}
              onChange={(e) => setCustomCert(e.target.value)}
              onKeyDown={handleCustomCertKeyDown}
              placeholder="e.g. Six Sigma Black Belt, CDL, Azure Fundamentals..."
              className="flex-1 px-3.5 py-2 rounded-lg border border-[#E8EAE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#344536] bg-white"
              style={{ color: "#252A25" }}
            />
            <button
              type="button"
              onClick={() => addCertification(customCert)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#344536" }}
            >
              <Plus size={14} />
              Add
            </button>
          </div>

          {/* Selected Certifications Tags */}
          {formData.certifications.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                Added Certifications ({formData.certifications.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {formData.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border"
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E8EAE6",
                      color: "#344536",
                    }}
                  >
                    <span>{cert}</span>
                    <button
                      type="button"
                      onClick={() => removeCertification(cert)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      aria-label={`Remove ${cert}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
