"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, MailCheck, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter the email address associated with your account.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const origin = window.location.origin;

      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${origin}/auth/callback?next=/reset-password`,
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      setSentToEmail(trimmedEmail);
      setSubmitted(true);
      setLoading(false);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "An unexpected error occurred. Please try again.";
      setErrorMessage(errorMsg);
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-4 space-y-4">
        <div
          className="mx-auto h-14 w-14 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "#F5F7FA" }}
        >
          <MailCheck size={28} style={{ color: "#C5A059" }} />
        </div>
        <h2 className="text-xl font-bold" style={{ color: "#142B45" }}>
          Password Reset Email Sent
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "#456789" }}>
          If an account exists for{" "}
          <strong className="text-sm font-semibold" style={{ color: "#142B45" }}>
            {sentToEmail}
          </strong>
          , you will receive a secure password reset link shortly.
        </p>
        <p className="text-xs leading-relaxed max-w-sm mx-auto" style={{ color: "#456789" }}>
          Please check your inbox (and spam folder) and click the link to create your new password.
        </p>
        <div className="pt-4 border-t border-gray-100 flex flex-col gap-2.5">
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
            style={{ backgroundColor: "#142B45" }}
          >
            <ArrowLeft size={16} />
            Back to Sign In
          </Link>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-xs font-medium hover:underline transition-colors"
            style={{ color: "#456789" }}
          >
            Didn&apos;t receive an email? Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Error alert */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg p-3 text-xs flex items-start gap-2.5 border"
          style={{
            backgroundColor: "#FEF2F2",
            borderColor: "#FCA5A5",
            color: "#991B1B",
          }}
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
          <span className="leading-relaxed">{errorMessage}</span>
        </div>
      )}

      {/* Email field */}
      <div>
        <label
          htmlFor="email"
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: "#142B45" }}
        >
          Account Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={loading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          className="w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            borderColor: "#DCE4EF",
            color: "#202B38",
            backgroundColor: "#FFFFFF",
          }}
        />
        <p className="mt-1.5 text-xs" style={{ color: "#456789" }}>
          We will send a one-time verification link to reset your password.
        </p>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white transition-all shadow-sm hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{
          backgroundColor: "#142B45",
        }}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Sending reset link...</span>
          </>
        ) : (
          <span>Send Password Reset Link</span>
        )}
      </button>

      <div className="text-center pt-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline transition-colors"
          style={{ color: "#456789" }}
        >
          <ArrowLeft size={13} />
          Return to Sign In
        </Link>
      </div>
    </form>
  );
}
