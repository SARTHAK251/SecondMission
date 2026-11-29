/**
 * Supabase browser client
 *
 * Use this client in Client Components ("use client").
 * It automatically persists the session in cookies so the server
 * can read it on subsequent requests.
 *
 * The `isSingleton: true` option ensures only one instance is created
 * per browser tab, even if the module is imported in multiple places.
 */
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { isSingleton: true }
  );
}
