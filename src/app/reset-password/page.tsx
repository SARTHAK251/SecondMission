import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import AuthCard from "@/components/auth/AuthCard";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password – SecondMission",
  description: "Set a new password for your SecondMission account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Create New Password"
      subtitle="Please enter and confirm your new password below."
      footer={
        <p>
          Need assistance?{" "}
          <Link
            href="/forgot-password"
            className="font-semibold hover:underline transition-colors"
            style={{ color: "#344536" }}
          >
            Request a new reset link
          </Link>
        </p>
      }
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-xs text-gray-400">
            Loading reset form...
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
