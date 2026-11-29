import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Profile, UserRoleType } from '../types/database';
import type { Lang } from '../lib/i18n';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  role: UserRoleType;
  loading: boolean;
  language: Lang;
  setLanguage: (lang: Lang) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRoleType>('student');
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState<Lang>(() => {
    return (localStorage.getItem('pathbridge_lang') as Lang) || 'en';
  });

  const setLanguage = (lang: Lang) => {
    setLanguageState(lang);
    localStorage.setItem('pathbridge_lang', lang);
    if (user && isSupabaseConfigured) {
      supabase.from('profiles').update({ preferred_language: lang }).eq('id', user.id).then(() => {});
    }
  };

  const fetchUserContext = async (uid: string) => {
    if (!isSupabaseConfigured) return;
    const [{ data: prof }, { data: roleRow }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', uid).maybeSingle(),
    ]);
    if (prof) {
      setProfile(prof as Profile);
      if (prof.preferred_language === 'hi' || prof.preferred_language === 'en') {
        setLanguageState(prof.preferred_language);
      }
    }
    if (roleRow?.role) {
      setRole(roleRow.role as UserRoleType);
    } else {
      setRole('student');
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchUserContext(user.id);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        fetchUserContext(data.session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        fetchUserContext(nextSession.user.id);
      } else {
        setProfile(null);
        setRole('student');
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setRole('student');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role,
        loading,
        language,
        setLanguage,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
