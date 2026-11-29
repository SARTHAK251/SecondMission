import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { VeteranProfile } from "@/types/onboarding";

export async function getDashboardContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("veteran_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<VeteranProfile>();

  if (error) {
    throw new Error("Unable to load your veteran profile.");
  }

  return { user, profile };
}
