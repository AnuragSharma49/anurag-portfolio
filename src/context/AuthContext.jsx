import { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sessionReady, setSessionReady] = useState(!isSupabaseConfigured);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [adminCheck, setAdminCheck] = useState({ userId: null, isAdmin: false });

  // 1. Load initial session and listen to auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const nextSession = data?.session ?? null;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setSessionReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setSessionReady(true);
      if (!nextSession?.user) {
        setAdminCheck({ userId: null, isAdmin: false });
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // 2. Verify admin membership inside an async callback
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user?.id) return undefined;

    let active = true;
    const targetUserId = user.id;

    supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', targetUserId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error('Admin verification failed:', error.message);
          setAdminCheck({ userId: targetUserId, isAdmin: false });
        } else {
          setAdminCheck({ userId: targetUserId, isAdmin: Boolean(data) });
        }
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const isAdmin = Boolean(user?.id && adminCheck.userId === user.id && adminCheck.isAdmin);
  const loading = !sessionReady || Boolean(user?.id && adminCheck.userId !== user.id);

  const signIn = async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ session, user, isAdmin, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}