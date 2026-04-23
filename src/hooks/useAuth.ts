/**
 * @file Authentication hook
 * @description Custom hook for accessing authentication state and actions
 * @module useAuth
 */

import { useEffect, useCallback } from 'react';
import { useAuthStore } from '@store/authStore';
import { supabase } from '@lib/supabase';
import { translateAuthError } from '@lib/validationSchemas';
import type { User, LoginCredentials, RegisterData } from '../types';
import type { Session, AuthError as SupabaseAuthError } from '@supabase/supabase-js';

/**
 * Authentication hook return type
 */
interface UseAuthReturn {
  // State
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  addPoints: (points: number) => void;

  // New methods
  checkEmailExists: (email: string) => Promise<boolean>;
  resendVerificationEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  translateAuthError: (error: SupabaseAuthError | string | null) => string;
}

/**
 * Custom hook for authentication
 * Provides user state and auth actions from Zustand store
 *
 * @example
 * ```tsx
 * const { user, isAuthenticated, login, logout } = useAuth();
 * ```
 */
export function useAuth(): UseAuthReturn {
  const user = useAuthStore((state) => state.user);
  const session = useAuthStore((state) => state.session);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const logout = useAuthStore((state) => state.logout);
  const refreshSession = useAuthStore((state) => state.refreshSession);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const addPoints = useAuthStore((state) => state.addPoints);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Check if we're on the auth callback page - skip refresh to avoid race condition
      const isCallbackPage = window.location.pathname === '/auth/callback';
      if (!isCallbackPage) {
        await refreshSession();
      }
    };

    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Check if email is already registered
   */
  const checkEmailExists = useCallback(async (email: string): Promise<boolean> => {
    try {
      // Check if user exists by attempting to send a password recovery
      // This is a workaround since Supabase doesn't expose email existence directly
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password',
      });

      // If no error, the email exists
      // If user_not_found error, the email doesn't exist
      // Note: This is rate-limited by Supabase
      if (error) {
        return error.message !== 'User not found';
      }

      // Alternative: Check profiles table
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('email')
        .eq('email', email)
        .maybeSingle();

      return !!profiles && !profileError;
    } catch {
      // If check fails, assume email doesn't exist
      return false;
    }
  }, []);

  /**
   * Resend email verification
   */
  const resendVerificationEmail = useCallback(
    async (email: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email,
        });

        if (error) {
          return {
            success: false,
            error: translateAuthError(error),
          };
        }

        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: translateAuthError(error as SupabaseAuthError),
        };
      }
    },
    []
  );

  /**
   * Request password reset
   */
  const resetPassword = useCallback(
    async (email: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + '/reset-password',
        });

        if (error) {
          return {
            success: false,
            error: translateAuthError(error),
          };
        }

        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: translateAuthError(error as SupabaseAuthError),
        };
      }
    },
    []
  );

  /**
   * Update user password
   */
  const updatePassword = useCallback(
    async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (error) {
          return {
            success: false,
            error: translateAuthError(error),
          };
        }

        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: translateAuthError(error as SupabaseAuthError),
        };
      }
    },
    []
  );

  return {
    user,
    session,
    isLoading,
    isAuthenticated,
    login,
    register,
    signInWithGoogle,
    logout,
    refreshSession,
    updateProfile,
    addPoints,
    checkEmailExists,
    resendVerificationEmail,
    resetPassword,
    updatePassword,
    translateAuthError,
  };
}

/**
 * Hook to check if user has specific role
 * For future role-based access control
 */
export function useHasRole(requiredRole?: string): boolean {
  const { user } = useAuth();

  if (!requiredRole || !user) {
    return false;
  }

  // Check if user has required role
  return user.role === requiredRole;
}

/**
 * Hook to get current user safely
 * Returns null if not authenticated
 */
export function useCurrentUser(): User | null {
  const { user, isAuthenticated } = useAuth();
  return isAuthenticated ? user : null;
}

/**
 * Hook to require authentication
 * Returns user if authenticated, throws error otherwise
 * Useful in protected components
 */
export function useRequireAuth(): User {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null as unknown as User;
  }

  if (!isAuthenticated || !user) {
    throw new Error('Authentication required');
  }

  return user;
}

export default useAuth;
