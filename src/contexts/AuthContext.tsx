import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';

export interface StudentProfile {
  user_id: string;
  full_name: string | null;
  whatsapp: string | null;
  date_of_birth: string | null;
  email: string | null;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: StudentProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInWithGoogle: (redirectPath?: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Where to send the student after a Google login completes, kept in
// sessionStorage (not the OAuth redirectTo URL) so it never collides with
// Supabase's own hash-based redirect handling. See signInWithGoogle below.
const POST_LOGIN_REDIRECT_KEY = 'fn_post_login_redirect';

// Set by EnrollModal right before sending a student to Google, when they
// clicked "Continue with Google" to both create an account AND buy a
// course in one step. Once their session lands, we skip straight to
// Stripe checkout for this course instead of just navigating somewhere.
const PENDING_CHECKOUT_KEY = 'fn_pending_checkout';

interface PendingCheckout {
  courseId: string;
  courseName: string;
  priceEur: number;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('user_id, full_name, whatsapp, date_of_birth, email')
      .eq('user_id', userId)
      .maybeSingle();
    setProfile((data as StudentProfile) ?? null);
  }, []);

  // If a Google login just completed, either send the student straight to
  // Stripe checkout for the course they were buying, or navigate them to
  // wherever they were headed before we sent them off to Google.
  const consumePendingRedirect = useCallback(
    async (userId: string, email: string | null) => {
      const pendingCheckoutRaw = sessionStorage.getItem(PENDING_CHECKOUT_KEY);
      if (pendingCheckoutRaw) {
        sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
        sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
        try {
          const pending = JSON.parse(pendingCheckoutRaw) as PendingCheckout;
          const { data, error } = await supabase.functions.invoke('create-checkout-session', {
            body: { ...pending, email, userId },
          });
          if (error || !data?.url) throw new Error('checkout unavailable');
          window.location.href = data.url;
          return;
        } catch {
          // Stripe / edge function unavailable -- fall through to a normal
          // dashboard redirect so the student isn't stuck on a blank page.
        }
      }

      const pendingPath = sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY);
      if (pendingPath) {
        sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
        navigate(pendingPath);
      }
    },
    [navigate]
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
      if (data.session?.user) {
        loadProfile(data.session.user.id);
        consumePendingRedirect(data.session.user.id, data.session.user.email ?? null);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession?.user) {
        loadProfile(newSession.user.id);
        consumePendingRedirect(newSession.user.id, newSession.user.email ?? null);
      } else {
        setProfile(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadProfile, consumePendingRedirect]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // Sends the student to Google's sign-in screen and back to `redirectPath`
  // (a hash-router path, e.g. "/portal" or "/courses/delf-a1") once done.
  // The destination is remembered in sessionStorage rather than baked into
  // the OAuth redirect URL, because this site uses hash-based routing and
  // Supabase also needs to attach its own auth data to the return URL --
  // two "#" fragments on the same URL would conflict with each other.
  const signInWithGoogle = async (redirectPath = '/portal') => {
    sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, redirectPath);
    const plainSiteUrl = window.location.href.split('#')[0];
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: plainSiteUrl },
    });
  };

  const refreshProfile = async () => {
    if (session?.user) await loadProfile(session.user.id);
  };

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, profile, loading, signOut, signInWithGoogle, refreshProfile }}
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
