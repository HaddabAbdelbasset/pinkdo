import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);

/**
 * Translates raw Supabase Auth errors into clear, friendly user-facing copy.
 */
export function formatAuthError(error) {
  if (!error) return null;
  const msg = (error.message || '').toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in. Check your inbox for our verification link.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (msg.includes('password should be at least') || msg.includes('weak password')) {
    return 'Please choose a stronger password (at least 8 characters with letters and numbers).';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('over_email_send_rate_limit')) {
    return 'Too many requests in a short time. Please wait a moment and try again.';
  }
  if (msg.includes('unable to validate email') || msg.includes('invalid email')) {
    return 'Please enter a valid email address.';
  }
  if (msg.includes('same password') || msg.includes('different from the old password')) {
    return 'Your new password must be different from your current password.';
  }
  if (msg.includes('network') || msg.includes('failed to fetch')) {
    return 'Unable to connect to PinkDo services. Check your internet connection and try again.';
  }

  return error.message || 'Something went wrong. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    // Restore persisted session on initial load / page refresh
    supabase.auth
      .getSession()
      .then(({ data: { session: existingSession } }) => {
        if (!mounted) return;
        setSession(existingSession ?? null);
        setUser(existingSession?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    // Subscribe to live auth state updates (login, logout, token refresh, password recovery)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!mounted) return;
      setSession(currentSession ?? null);
      setUser(currentSession?.user ?? null);
      setLoading(false);

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      } else if (event === 'SIGNED_OUT') {
        setIsRecoveryMode(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async ({ fullName, email, password }) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured yet. Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
        emailRedirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      return { error: formatAuthError(error) };
    }

    // Supabase protects against email enumeration by returning an empty identities array
    // when a confirmed user already exists for that email.
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        error: 'An account with this email already exists. Try signing in instead.',
      };
    }

    return {
      data,
      needsEmailConfirmation: !data?.session,
      error: null,
    };
  };

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured yet. Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      return { error: formatAuthError(error) };
    }

    return { data, error: null };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { error: formatAuthError(error) };
    }
    return { error: null };
  };

  const requestPasswordReset = async (email) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured yet. Check your environment variables.' };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      return { error: formatAuthError(error) };
    }

    return { error: null };
  };

  const updatePassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { error: formatAuthError(error) };
    }
    setIsRecoveryMode(false);
    return { error: null };
  };

  /**
   * Verifies the signed-in user's current password, then updates to the new password.
   * Works for any authenticated account directly from inside the dashboard.
   */
  const changePassword = async ({ currentPassword, newPassword }) => {
    if (!user?.email) {
      return { error: 'You must be logged in to change your password.' };
    }

    // Re-authenticate with current password so an unlocked device cannot hijack the account
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (verifyError) {
      return { error: 'Your current password is incorrect. Please try again.' };
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      return { error: formatAuthError(updateError) };
    }

    return { error: null };
  };

  const displayName =
    user?.user_metadata?.full_name?.trim() ||
    user?.email?.split('@')[0] ||
    'Friend';

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        displayName,
        isRecoveryMode,
        isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
