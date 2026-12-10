import { createClient, type SupabaseClient } from '@supabase/supabase-js';

interface PublicRuntimeConfig {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

interface WindowWithPublicConfig extends Window {
  __PUBLIC_CONFIG__?: PublicRuntimeConfig;
}

function createConfiguredClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

function readWindowPublicConfig(): { url: string; anonKey: string } {
  if (typeof window === 'undefined') {
    return { url: '', anonKey: '' };
  }
  const cfg = (window as WindowWithPublicConfig).__PUBLIC_CONFIG__;
  return {
    url: cfg?.VITE_SUPABASE_URL?.trim() ?? '',
    anonKey: cfg?.VITE_SUPABASE_ANON_KEY?.trim() ?? '',
  };
}

function readInitialConfig(): { url: string; anonKey: string } {
  const buildUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
  const buildAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
  if (buildUrl && buildAnonKey) {
    return { url: buildUrl, anonKey: buildAnonKey };
  }
  return readWindowPublicConfig();
}

const initialConfig = readInitialConfig();

export let isSupabaseConfigured = Boolean(
  initialConfig.url && initialConfig.anonKey
);

/**
 * Reusable browser-safe Supabase client.
 * Uses only the public Project URL and Publishable/Anon key via Vite env vars,
 * HTML-injected window.__PUBLIC_CONFIG__, or /api/public-config fallback.
 */
export let supabase: SupabaseClient | null = isSupabaseConfigured
  ? createConfiguredClient(initialConfig.url, initialConfig.anonKey)
  : null;

let pendingInit: Promise<SupabaseClient | null> | null = null;

/**
 * Ensures the Supabase client is initialized using window.__PUBLIC_CONFIG__
 * first, then falling back to /api/public-config with credentials included.
 */
export async function ensureSupabaseClient(): Promise<SupabaseClient | null> {
  if (supabase) return supabase;

  const winCfg = readWindowPublicConfig();
  if (winCfg.url && winCfg.anonKey) {
    supabase = createConfiguredClient(winCfg.url, winCfg.anonKey);
    isSupabaseConfigured = true;
    return supabase;
  }

  if (!pendingInit) {
    pendingInit = (async () => {
      try {
        const res = await fetch('/api/public-config', {
          cache: 'no-store',
          credentials: 'include',
        });
        if (!res.ok) return null;
        const data = (await res.json()) as PublicRuntimeConfig;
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
