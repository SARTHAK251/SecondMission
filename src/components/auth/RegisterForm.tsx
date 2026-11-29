"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, AlertCircle, Loader2, MailCheck, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please re-enter.");
      return;
    }
    if (!acceptTerms) {
      setErrorMessage("You must accept the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const origin = window.location.origin;

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
          emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) {
        if (error.message.includes("User already registered")) {
          setErrorMessage(
            "An account with this email address already exists. Please sign in instead."
          );
        } else {
          setErrorMessage(error.message);
        }
        setLoading(false);
        return;
      }

      // If Supabase is configured with email confirmation enabled (default in production)
      // or if session is null, prompt user to verify email
      setRegisteredEmail(trimmedEmail);
      setVerificationSent(true);
      setLoading(false);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "An unexpected error occurred. Please try again.";
      setErrorMessage(errorMsg);
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="text-center py-4 space-y-4">
        <div
          className="mx-auto h-14 w-14 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "#F5F7FA" }}
        >
          <MailCheck size={28} style={{ color: "#C5A059" }} />
        </div>
        <h2 className="text-xl font-bold" style={{ color: "#142B45" }}>
          Verify Your Email
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "#456789" }}>
          We have sent an activation link to:
          <br />
          <strong className="text-sm font-semibold" style={{ color: "#142B45" }}>
            {registeredEmail}
          </strong>
        </p>
        <p className="text-xs leading-relaxed max-w-sm mx-auto" style={{ color: "#456789" }}>
          Please click the verification link in your email to confirm your account and access your
          personalized SecondMission dashboard.
        </p>
        <div className="pt-4 border-t border-gray-100 flex flex-col gap-2.5">
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
            style={{ backgroundColor: "#142B45" }}
          >
            Go to Sign In
            <ArrowRight size={16} />
          </Link>
          <button
            type="button"
            onClick={() => setVerificationSent(false)}
            className="text-xs font-medium hover:underline transition-colors"
            style={{ color: "#456789" }}
          >
            Need to change your email? Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

      {/* Full Name */}
      <div>
        <label
          htmlFor="fullName"
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: "#142B45" }}
        >
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          disabled={loading}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g. Marcus Johnson"
          className="w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            borderColor: "#DCE4EF",
            color: "#202B38",
            backgroundColor: "#FFFFFF",
          }}
        />
      </div>

      {/* Email Address */}
      <div>
        <label
          htmlFor="email"
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: "#142B45" }}
        >
          Email Address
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
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="password"
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: "#142B45" }}
        >
          Password (min. 8 characters)
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
            className="w-full px-3.5 py-2.5 pr-10 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              borderColor: "#DCE4EF",
              color: "#202B38",
              backgroundColor: "#FFFFFF",
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={loading}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Confirm Password */}
      <div>
        <label
          htmlFor="confirmPassword"
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: "#142B45" }}
        >
          Confirm Password
        </label>
        <div className="relative">
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            disabled={loading}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            className="w-full px-3.5 py-2.5 pr-10 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              borderColor: "#DCE4EF",
              color: "#202B38",
              backgroundColor: "#FFFFFF",
            }}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            disabled={loading}
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Terms & Privacy acceptance */}
      <div className="flex items-start pt-1">
        <input
          id="accept-terms"
          name="accept-terms"
          type="checkbox"
          required
          disabled={loading}
          checked={acceptTerms}
          onChange={(e) => setAcceptTerms(e.target.checked)}
          className="h-4 w-4 mt-0.5 rounded border-gray-300 focus:ring-offset-0 cursor-pointer shrink-0"
          style={{ accentColor: "#142B45" }}
        />
        <label
          htmlFor="accept-terms"
          className="ml-2 block text-xs cursor-pointer select-none leading-relaxed"
          style={{ color: "#456789" }}
        >
          I agree to SecondMission&apos;s Terms of Service and acknowledge the Privacy Policy.
        </label>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white transition-all shadow-sm hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{
          backgroundColor: "#142B45",
        }}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Creating account...</span>
          </>
        ) : (
          <span>Create Account</span>
        )}
      </button>
    </form>
  );
}
