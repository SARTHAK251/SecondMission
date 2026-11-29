/**
 * Supabase server client
 *
 * Use this client in Server Components, Route Handlers and Server Functions.
 *
 * Rules:
 * - Always call `createClient()` once per request — never share an instance.
 * - `cookies()` is async in Next.js 16; we `await` it here.
 * - `setAll` writes to cookieStore in Route Handlers and Server Actions.
 *   In Server Components, attempting to set cookies throws an error which
 *   is caught and safely ignored because session refresh is handled by proxy.ts.
 */
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Called from a Server Component where setting cookies is not allowed.
            // Safe to ignore because proxy.ts handles session refreshing.
          }
        },
      },
    }
  );
}
