import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";

export function isSupabaseConfigured() {
  return getSupabaseEnv().configured;
}

export function createClient(): SupabaseClient | null {
  const { url, key, configured } = getSupabaseEnv();
  if (!configured) return null;
  return createBrowserClient(url, key);
}
