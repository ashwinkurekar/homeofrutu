import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { siteConfig } from '@/src/config/siteConfig';

interface PublicRuntimeConfig {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SITE_URL?: string;
}

interface WindowWithPublicConfig extends Window {
  __PUBLIC_CONFIG__?: PublicRuntimeConfig;
}

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '[::1]' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.localhost')
  );
}

/**
 * Resolves the canonical origin for Supabase email confirmation & password reset redirects.
 * - Uses explicit VITE_SITE_URL when provided (if non-local).
 * - Preserves Google AI Studio preview origins (*.run.app) so dev-preview testing works.
 * - Uses current HTTPS non-local origin (e.g. https://house-of-rutu.vercel.app).
 * - Never allows localhost/127.0.0.1 to become the redirect URL; falls back to productionUrl.
 */
export function getAuthRedirectOrigin(): string {
  const configuredSiteUrl = (
    import.meta.env.VITE_SITE_URL?.trim() ||
    (typeof window !== 'undefined'
      ? (window as WindowWithPublicConfig).__PUBLIC_CONFIG__?.VITE_SITE_URL?.trim()
      : '') ||
    ''
  );

  if (configuredSiteUrl) {
    try {
      const parsed = new URL(configuredSiteUrl);
      if (parsed.protocol === 'https:' && !isLocalHostname(parsed.hostname)) {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed VITE_SITE_URL and continue fallback resolution
    }
  }

  if (typeof window !== 'undefined') {
    const { protocol, hostname, origin } = window.location;
    if (protocol === 'https:' && !isLocalHostname(hostname)) {
      return origin;
    }
  }

  return siteConfig.productionUrl;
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
