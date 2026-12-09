import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/env";

/** Cookie-aware client for the admin area (acts as the signed-in user; RLS applies). */
export async function createSessionClient() {
  const cookieStore = await cookies();
  // Supabase reads Date.now() while loading the session. With Cache Components a runtime
  // prefetch would otherwise prerender that and fail, so mark what follows as request-time.
  await io();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes sessions, so this is safe to ignore.
        }
      },
    },
  });
}
