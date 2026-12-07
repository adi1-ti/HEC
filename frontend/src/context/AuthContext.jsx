import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { fetchAuthStatus, fetchCurrentUser } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendAuthConfigured, setBackendAuthConfigured] = useState(false);

  const loadBackendProfile = async (currentSession) => {
    if (!currentSession?.access_token) {
      setProfile(null);
      return;
    }

    try {
      const me = await fetchCurrentUser(currentSession.access_token);
      if (me && me.user) {
        setProfile(me.user);
        return;
      }
    } catch {
      // Fallback to basic session metadata if backend /auth/me unavailable
    }

    const u = currentSession.user;
    setProfile({
      id: u.id,
      email: u.email,
      full_name: u.user_metadata?.full_name || u.email,
      district: u.user_metadata?.district || '',
      role: u.app_metadata?.role === 'official' ? 'official' : 'public'
    });
  };

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const status = await fetchAuthStatus().catch(() => null);
        if (mounted && status) {
          setBackendAuthConfigured(Boolean(status.supabase_auth_configured));
        }

        if (!isSupabaseConfigured || !supabase) {
          if (mounted) setLoading(false);
          return;
        }

        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data?.session || null);
        if (data?.session) {
          await loadBackendProfile(data.session);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        mounted = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      if (newSession) {
        await loadBackendProfile(newSession);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    if (!supabase) throw new Error('Supabase Auth is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data?.session) {
      await loadBackendProfile(data.session);
    }
    return data;
  };

  const signUp = async ({ email, password, fullName, district }) => {
    if (!supabase) throw new Error('Supabase Auth is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          district,
          role: 'public'
        }
      }
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  const value = {
    supabaseConfigured: isSupabaseConfigured,
    backendAuthConfigured,
    session,
    user: session?.user || null,
    profile,
    isAuthenticated: Boolean(session?.user),
    isOfficial: profile?.role === 'official' || profile?.role === 'admin',
    loading,
    signIn,
    signUp,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
