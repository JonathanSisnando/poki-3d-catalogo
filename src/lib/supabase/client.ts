"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "@/lib/supabase/config";

let browserClient: SupabaseClient | null = null;

/**
 * Cria (ou reutiliza) o cliente Supabase para componentes Client usando
 * NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
 */
export function createSupabaseBrowserClient(): SupabaseClient | null {
  const { url, publishableKey, isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return null;
  }

  if (!browserClient) {
    browserClient = createBrowserClient(url, publishableKey);
  }

  return browserClient;
}
