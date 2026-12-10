import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function createConfiguredClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

const buildUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const buildAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export let isSupabaseConfigured = Boolean(buildUrl && buildAnonKey);

/**
 * Reusable browser-safe Supabase client.
 * Uses only the public Project URL and Publishable/Anon key via Vite env vars
 * or the runtime /api/public-config endpoint when build-time env vars are absent.
 */
export let supabase: SupabaseClient | null = isSupabaseConfigured
  ? createConfiguredClient(buildUrl, buildAnonKey)
  : null;

let pendingInit: Promise<SupabaseClient | null> | null = null;

/**
 * Lazily initializes the Supabase client from /api/public-config when
 * build-time VITE_SUPABASE_* variables were not embedded in the bundle.
 */
export async function ensureSupabaseClient(): Promise<SupabaseClient | null> {
  if (supabase) return supabase;

  if (!pendingInit) {
    pendingInit = (async () => {
      try {
        const res = await fetch('/api/public-config', { cache: 'no-store' });
        if (!res.ok) return null;
        const data = (await res.json()) as {
          VITE_SUPABASE_URL?: string;
          VITE_SUPABASE_ANON_KEY?: string;
        };
        const runtimeUrl = data?.VITE_SUPABASE_URL?.trim() ?? '';
        const runtimeAnonKey = data?.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
        if (!runtimeUrl || !runtimeAnonKey) return null;

        supabase = createConfiguredClient(runtimeUrl, runtimeAnonKey);
        isSupabaseConfigured = true;
        return supabase;
      } catch {
        return null;
      } finally {
        pendingInit = null;
      }
    })();
  }

  return pendingInit;
}

/**
 * Helper for future database/auth modules that require an active client instance.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment secrets.'
    );
  }
  return supabase;
}
