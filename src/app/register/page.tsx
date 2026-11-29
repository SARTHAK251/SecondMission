import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuthCard from "@/components/auth/AuthCard";
import RegisterForm from "@/components/auth/RegisterForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Create Account – SecondMission",
  description:
    "Join SecondMission and begin translating your military experience into civilian career pathways.",
};

export default async function RegisterPage() {
  // Server-side authentication check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <AuthCard
      title="Start Your Second Mission"
      subtitle="Create your account to unlock AI skill translation, resume generation and career pathways."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold hover:underline transition-colors"
            style={{ color: "#142B45" }}
          >
            Sign in
          </Link>
        </p>
      }
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-xs text-gray-400">
            Loading registration form...
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
