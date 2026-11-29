"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Save, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import {
  INITIAL_ONBOARDING_DATA,
  type OnboardingFormData,
  type VeteranProfile,
} from "@/types/onboarding";
import OnboardingProgressBar from "./OnboardingProgressBar";
import Step1PersonalInfo from "./Step1PersonalInfo";
import Step2ServiceBackground from "./Step2ServiceBackground";
import Step3Education from "./Step3Education";
import Step4CareerPreferences from "./Step4CareerPreferences";
import Step5Review from "./Step5Review";

interface OnboardingWizardProps {
  userId?: string;
  initialProfile?: VeteranProfile | null;
  userEmail?: string;
  userFullName?: string;
  isEditMode?: boolean;
}

const STEP_TITLES = [
  "Personal Info",
  "Service Background",
  "Education",
  "Career Preferences",
  "Review & Submit",
];

export default function OnboardingWizard({
  initialProfile,
  userFullName,
  isEditMode = false,
}: OnboardingWizardProps) {
  const router = useRouter();

  // Populate from initial profile or fall back to defaults
  const [formData, setFormData] = useState<OnboardingFormData>(() => {
    if (initialProfile) {
      return {
        full_name: initialProfile.full_name || userFullName || "",
        phone: initialProfile.phone || "",
        location: initialProfile.location || "",
        years_of_service: initialProfile.years_of_service ?? 4,
        service_category: initialProfile.service_category || "",
        responsibilities: initialProfile.responsibilities || "",
        highest_qualification: initialProfile.highest_qualification || "",
        certifications: Array.isArray(initialProfile.certifications)
          ? initialProfile.certifications
          : [],
        preferred_industries: Array.isArray(initialProfile.preferred_industries)
          ? initialProfile.preferred_industries
          : [],
        preferred_roles: Array.isArray(initialProfile.preferred_roles)
          ? initialProfile.preferred_roles
          : [],
        preferred_location: initialProfile.preferred_location || "",
        onboarding_completed: initialProfile.onboarding_completed || false,
      };
    }
    return {
      ...INITIAL_ONBOARDING_DATA,
      full_name: userFullName || "",
    };
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [maxAccessibleStep, setMaxAccessibleStep] = useState(isEditMode ? 5 : 1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [securityConfirmed, setSecurityConfirmed] = useState(false);

  // Loading states
  const [isSavingStep, setIsSavingStep] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [serverMessage, setServerMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const updateFormData = (patch: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
    // Clear field-level error when updated
    const updatedKeys = Object.keys(patch);
    setErrors((prev) => {
      const next = { ...prev };
      updatedKeys.forEach((k) => delete next[k]);
      return next;
    });
  };

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!formData.full_name.trim()) {
        newErrors.full_name = "Full name is required.";
      }
      if (!formData.phone.trim()) {
        newErrors.phone = "Phone number is required.";
      } else if (formData.phone.trim().length < 7) {
        newErrors.phone = "Please enter a valid contact phone number.";
      }
      if (!formData.location.trim()) {
        newErrors.location = "Current location is required.";
      }
    } else if (stepNumber === 2) {
      if (
        formData.years_of_service === undefined ||
        formData.years_of_service === null ||
        Number(formData.years_of_service) < 0
      ) {
        newErrors.years_of_service = "Valid years of service required.";
      }
      if (!formData.service_category.trim()) {
        newErrors.service_category = "Please select your primary service category.";
      }
      if (!formData.responsibilities.trim()) {
        newErrors.responsibilities = "Please provide an overview of your responsibilities.";
      } else if (formData.responsibilities.trim().length < 25) {
        newErrors.responsibilities =
          "Please write at least 25 characters to provide meaningful detail for AI skill mapping.";
      }
    } else if (stepNumber === 3) {
      if (!formData.highest_qualification.trim()) {
        newErrors.highest_qualification = "Please select your highest level of education.";
      }
    } else if (stepNumber === 4) {
      if (!formData.preferred_industries.length) {
        newErrors.preferred_industries = "Please select at least one target industry.";
      }
      if (!formData.preferred_roles.length) {
        newErrors.preferred_roles = "Please select or add at least one target role title.";
      }
      if (!formData.preferred_location.trim()) {
        newErrors.preferred_location = "Target location / remote preference is required.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Secure server-side persistence via POST /api/onboarding/save.
   * Uses the authenticated user's session verified by Supabase on the server.
   */
  const saveToServer = async (
    completed: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch("/api/onboarding/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.full_name.trim(),
          phone: formData.phone.trim(),
          location: formData.location.trim(),
          years_of_service: Number(formData.years_of_service) || 0,
          service_category: formData.service_category,
          responsibilities: formData.responsibilities.trim(),
          highest_qualification: formData.highest_qualification,
          certifications: formData.certifications,
          preferred_industries: formData.preferred_industries,
          preferred_roles: formData.preferred_roles,
          preferred_location: formData.preferred_location.trim(),
          onboarding_completed: completed,
          security_certified: completed ? securityConfirmed : undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        let errorMsg = result.error || "Failed to save profile.";
        if (result.details?.fieldErrors) {
          const firstFieldKey = Object.keys(result.details.fieldErrors)[0];
          const firstFieldErrors = result.details.fieldErrors[firstFieldKey];
          if (Array.isArray(firstFieldErrors) && firstFieldErrors[0]) {
            errorMsg = firstFieldErrors[0];
          }
        }
        return { success: false, error: errorMsg };
      }

      // Synchronize client form state with verified server completion status
      if (result.profile?.onboarding_completed !== undefined) {
        setFormData((prev) => ({
          ...prev,
          onboarding_completed: result.profile.onboarding_completed,
        }));
      }

      return { success: true };
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Network error while saving profile. Please check your connection.";
      return { success: false, error: msg };
    }
  };

  /**
   * Continue button handler:
   * Validates current step client-side, then saves current progress to the server
   * BEFORE moving to the next step. If saving fails, stays on current step without
   * losing entered data.
   */
  const handleNext = async () => {
    setServerMessage(null);
    if (!validateStep(currentStep)) {
      return;
    }

    setIsSavingStep(true);
    const saveResult = await saveToServer(false);
    setIsSavingStep(false);

    if (!saveResult.success) {
      setServerMessage({
        type: "error",
        text: `Could not save progress to server: ${saveResult.error}. Your entered data is preserved.`,
      });
      return;
    }

    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    setMaxAccessibleStep((prev) => Math.max(prev, nextStep));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setServerMessage(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = async (targetStep: number) => {
    setServerMessage(null);
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (targetStep > currentStep) {
      if (validateStep(currentStep)) {
        setIsSavingStep(true);
        const saveResult = await saveToServer(false);
        setIsSavingStep(false);

        if (!saveResult.success) {
          setServerMessage({
            type: "error",
            text: `Could not save progress: ${saveResult.error}. Your data is preserved.`,
          });
          return;
        }

        setCurrentStep(targetStep);
        setMaxAccessibleStep((prev) => Math.max(prev, targetStep));
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  /**
   * Save Draft button handler:
   * Saves current progress to server with onboarding_completed = false.
   */
  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    setServerMessage(null);

    const saveResult = await saveToServer(false);
    setIsSavingDraft(false);

    if (!saveResult.success) {
      setServerMessage({
        type: "error",
        text: `Failed to save draft: ${saveResult.error}. Your entered data is preserved.`,
      });
      return;
    }

    setServerMessage({
      type: "success",
      text: "Draft progress saved securely to server.",
    });
  };

  /**
   * Final submission on Step 5:
   * Validates all required fields across all steps, verifies security certification,
   * then saves onboarding_completed = true only after successful server validation.
   */
  const handleSubmit = async () => {
    setServerMessage(null);

    // 1. Re-verify all steps before final submission
    for (let s = 1; s <= 4; s++) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        setServerMessage({
          type: "error",
          text: `Please complete all required fields in Step ${s} before submitting.`,
        });
        return;
      }
    }

    // 2. Verify security checkbox
    if (!securityConfirmed) {
      setServerMessage({
        type: "error",
        text: "Please certify that all submitted information is unclassified before completing onboarding.",
      });
      return;
    }

    setIsSubmitting(true);
    const saveResult = await saveToServer(true);

    if (!saveResult.success) {
      setIsSubmitting(false);
      setServerMessage({
        type: "error",
        text: `Submission failed: ${saveResult.error}. Your entered data is preserved.`,
      });
      return;
    }

    // 3. Success: redirect to dashboard
    router.push("/dashboard?onboarding=complete");
    router.refresh();
  };

  const isBusy = isSavingStep || isSavingDraft || isSubmitting;

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      {/* Header bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md"
            style={{ backgroundColor: "#142B45", color: "#C5A059" }}
          >
            {isEditMode ? "Profile Management" : "Veteran Onboarding"}
          </span>
          <h1 className="text-2xl font-bold tracking-tight mt-1" style={{ color: "#142B45" }}>
            {isEditMode ? "Update Transition Profile" : "Build Your Transition Profile"}
          </h1>
        </div>

        {/* Save Draft Action */}
        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={isBusy}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition-colors hover:bg-white self-start sm:self-auto disabled:opacity-60"
          style={{
            borderColor: "#DCE4EF",
            backgroundColor: "#FFFFFF",
            color: "#142B45",
          }}
        >
          {isSavingDraft ? (
            <Loader2 size={13} className="animate-spin text-gray-500" />
          ) : (
            <Save size={13} />
          )}
          <span>{isSavingDraft ? "Saving..." : "Save Draft"}</span>
        </button>
      </div>

      {/* Progress Bar */}
      <OnboardingProgressBar
        currentStep={currentStep}
        totalSteps={5}
        stepTitles={STEP_TITLES}
        onStepClick={handleStepClick}
        maxAccessibleStep={maxAccessibleStep}
      />

      {/* Server Alerts */}
      {serverMessage && (
        <div
          role="alert"
          className={`mb-6 p-4 rounded-xl text-xs flex items-start gap-2.5 border ${
            serverMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {serverMessage.type === "success" ? (
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
          )}
          <span className="leading-relaxed font-medium">{serverMessage.text}</span>
        </div>
      )}

      {/* Form Card */}
      <div
        className="bg-white rounded-2xl p-6 sm:p-8 border shadow-xs"
        style={{ borderColor: "#E8EDF3" }}
      >
        {currentStep === 1 && (
          <Step1PersonalInfo
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        )}

        {currentStep === 2 && (
          <Step2ServiceBackground
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        )}

        {currentStep === 3 && (
          <Step3Education
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        )}

        {currentStep === 4 && (
          <Step4CareerPreferences
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        )}

        {currentStep === 5 && (
          <Step5Review
            formData={formData}
            goToStep={handleStepClick}
            isSubmitting={isSubmitting}
            securityConfirmed={securityConfirmed}
            setSecurityConfirmed={setSecurityConfirmed}
          />
        )}

        {/* Action Buttons */}
        <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-gray-50 disabled:opacity-60"
              style={{
                borderColor: "#DCE4EF",
                color: "#142B45",
              }}
            >
              <ArrowLeft size={14} />
              Previous Step
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold text-white transition-opacity shadow-sm hover:opacity-95 disabled:opacity-60"
                style={{ backgroundColor: "#142B45" }}
              >
                {isSavingStep ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-white" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isBusy}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold text-white transition-opacity shadow-sm hover:opacity-95 disabled:opacity-60"
                style={{ backgroundColor: "#C5A059" }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-white" />
                    <span>Submitting Profile...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} />
                    <span>Complete Onboarding</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
