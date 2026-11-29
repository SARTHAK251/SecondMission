import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuthCard from "@/components/auth/AuthCard";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Forgot Password – SecondMission",
  description: "Reset your SecondMission account password safely and securely.",
};

export default async function ForgotPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <AuthCard
      title="Reset Your Password"
      subtitle="Enter your account email and we'll send you instructions to choose a new password."
      footer={
        <p>
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-semibold hover:underline transition-colors"
            style={{ color: "#344536" }}
          >
            Sign in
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
        <ForgotPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
