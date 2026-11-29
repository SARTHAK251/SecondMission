"use client";

import React from "react";
import { Check } from "lucide-react";

interface OnboardingProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepTitles: string[];
  onStepClick?: (step: number) => void;
  maxAccessibleStep?: number;
}

export default function OnboardingProgressBar({
  currentStep,
  totalSteps,
  stepTitles,
  onStepClick,
  maxAccessibleStep = currentStep,
}: OnboardingProgressBarProps) {
  const progressPercent = Math.round(((currentStep - 1) / (totalSteps - 1)) * 100);

  return (
    <div className="w-full mb-8">
      {/* Top progress indicator & mobile summary */}
      <div className="flex items-center justify-between text-xs mb-3">
        <div className="flex items-center gap-2">
          <span
            className="font-bold px-2.5 py-0.5 rounded-full text-[11px]"
            style={{ backgroundColor: "#142B45", color: "#C5A059" }}
          >
            Step {currentStep} of {totalSteps}
          </span>
          <span className="font-semibold text-sm hidden sm:inline" style={{ color: "#142B45" }}>
            {stepTitles[currentStep - 1]}
          </span>
        </div>
        <span className="font-medium" style={{ color: "#456789" }}>
          {progressPercent}% Completed
        </span>
      </div>

      {/* Progress line */}
      <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden mb-6">
        <div
          className="h-full transition-all duration-300 rounded-full"
          style={{
            width: `${Math.max(10, progressPercent)}%`,
            backgroundColor: "#C5A059",
          }}
        />
      </div>

      {/* Desktop Stepper */}
      <div className="hidden sm:grid grid-cols-5 gap-2">
        {stepTitles.map((title, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isClickable = onStepClick && stepNumber <= maxAccessibleStep;

          return (
            <button
              key={title}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepClick?.(stepNumber)}
              className={`flex items-center gap-2.5 p-2 rounded-xl text-left transition-all ${
                isClickable ? "cursor-pointer hover:bg-white" : "cursor-default opacity-80"
              }`}
            >
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                  isCompleted
                    ? "bg-emerald-600 text-white"
                    : isCurrent
                    ? "text-white ring-2 ring-offset-1"
                    : "bg-gray-200 text-gray-500"
                }`}
                style={
                  isCurrent
                    ? { backgroundColor: "#142B45", "--tw-ring-color": "#C5A059" } as React.CSSProperties
                    : {}
                }
              >
                {isCompleted ? <Check size={14} strokeWidth={2.5} /> : stepNumber}
              </div>
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold leading-tight truncate ${
                    isCurrent ? "font-bold" : ""
                  }`}
                  style={{
                    color: isCurrent ? "#142B45" : isCompleted ? "#202B38" : "#8DAFC7",
                  }}
                >
                  {title}
                </p>
                <p className="text-[10px] text-gray-400 truncate">
                  {isCompleted ? "Completed" : isCurrent ? "In Progress" : "Pending"}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
