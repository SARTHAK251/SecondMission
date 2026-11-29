import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuthCard from "@/components/auth/AuthCard";
import LoginForm from "@/components/auth/LoginForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Sign In – SecondMission",
  description: "Sign in to your SecondMission veteran career transition account.",
};

export default async function LoginPage() {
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
      title="Welcome Back"
      subtitle="Sign in to continue your civilian career transition mission."
      footer={
        <p>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold hover:underline transition-colors"
            style={{ color: "#344536" }}
          >
            Create an account
          </Link>
        </p>
      }
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-xs text-gray-400">
            Loading sign in form...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
