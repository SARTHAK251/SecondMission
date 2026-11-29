"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      // Fallback: force redirect to signout route
      window.location.href = "/login";
    }
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed"
      style={{ color: "#142B45" }}
      title="Sign out of SecondMission"
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin text-gray-500" />
      ) : (
        <LogOut size={14} />
      )}
      <span>{loading ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}
