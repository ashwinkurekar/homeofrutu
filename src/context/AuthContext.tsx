import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabaseClient';
import { CustomerProfile } from '@/src/types/store';

interface AuthActionResult {
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: CustomerProfile | null;
  isAdmin: boolean;
  loading: boolean;
  isConfigured: boolean;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthActionResult>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (fullName: string, phone: string) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const loadUserMeta = useCallback(async (activeUser: User | null) => {
    if (!activeUser || !supabase) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    const fallbackProfile: CustomerProfile = {
      id: activeUser.id,
      fullName:
        String(activeUser.user_metadata?.full_name ?? '').trim() ||
        activeUser.email?.split('@')[0] ||
        'Customer',
      email: activeUser.email ?? '',
      phone: String(activeUser.user_metadata?.phone ?? ''),
    };

    try {
      const { data: profData, error: profErr } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone')
        .eq('id', activeUser.id)
        .maybeSingle();

      if (!profErr && profData) {
        setProfile({
          id: profData.id,
          fullName: profData.full_name || fallbackProfile.fullName,
          email: profData.email || fallbackProfile.email,
          phone: profData.phone || '',
        });
      } else {
        setProfile(fallbackProfile);
      }
    } catch {
      setProfile(fallbackProfile);
    }

    try {
      const { data: roleData, error: roleErr } = await supabase
        .from('admin_roles')
        .select('role')
        .eq('user_id', activeUser.id)
        .maybeSingle();

      setIsAdmin(Boolean(!roleErr && roleData));
    } catch {
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      await loadUserMeta(data.session?.user ?? null);
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      void loadUserMeta(nextSession?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserMeta]);

  const signUp = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/account`,
      },
    });
    if (error) return { error: error.message };
    return {
      needsEmailConfirmation: !data.session,
    };
  };

  const signIn = async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    return {};
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  };

  const requestPasswordReset = async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { error: error.message };
    return {};
  };

  const updatePassword = async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    return {};
  };

  const updateProfile = async (
    fullName: string,
    phone: string
  ): Promise<AuthActionResult> => {
    if (!supabase || !user) {
      return { error: 'Please sign in first.' };
    }

    const { error: authErr } = await supabase.auth.updateUser({
      data: { full_name: fullName.trim(), phone: phone.trim() },
    });
    if (authErr) return { error: authErr.message };

    // Attempt profile table update gracefully if table exists
    const { error: dbErr } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: fullName.trim(),
        email: user.email ?? '',
        phone: phone.trim(),
        updated_at: new Date().toISOString(),
      });

    if (dbErr && dbErr.code !== '42P01' && dbErr.code !== 'PGRST205') {
      return { error: dbErr.message };
    }

    await loadUserMeta(user);
    return {};
  };

  const refreshProfile = async () => {
    await loadUserMeta(user);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAdmin,
        loading,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
