/**
 * @file Authentication store
 * @description Zustand store for managing user authentication state
 * @module authStore
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, profileRowToUser } from '@lib/supabase';
import { validateLoginCredentials, validateRegistration } from '@lib/validations';
import { VALIDATION_MESSAGES } from '@lib/constants';
import type { User, AuthState, LoginCredentials, RegisterData } from '../types';
import type { Session } from '@supabase/supabase-js';

/**
 * Authentication store state and actions
 */
interface AuthStore extends AuthState {
  // Actions
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  addPoints: (points: number) => void;
  clearError: () => void;
  setSession: (user: User, session: Session) => void;
  setIsLoading: (isLoading: boolean) => void;
}

/**
 * Initial authentication state
 */
const initialState: AuthState = {
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
};

/**
 * Authentication store
 * Manages user session, login/logout/register actions
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      /**
       * Subscribe to Supabase auth changes on store initialization
       * Note: This listener handles real-time auth events, not initial hydration
       */
      _authListener: (() => {
        supabase.auth.onAuthStateChange((event, session) => {
          console.log('Auth state changed:', event, !!session);

          // ✅ Skip handling on callback page - AuthCallback will handle it
          const isCallbackPage = window.location.pathname === '/auth/callback';
          if (isCallbackPage) {
            console.log('On callback page - skipping auth listener');
            return;
          }

          // Handle all "signed in" events including token refresh
          if (session && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
            // Fetch profile and update store
            supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle()
              .then(({ data: profileData }) => {
                if (profileData) {
                  const user = profileRowToUser(profileData);
                  set({ user, session, isAuthenticated: true, isLoading: false });
                } else {
                  // ✅ Profile doesn't exist - don't wipe state
                  // AuthCallback will handle creation and navigation
                  set({ isLoading: false });
                }
              });
          } else if (event === 'SIGNED_OUT') {
            // Only clear state if we actually have a session to clear
            // This prevents overwriting persisted state during hydration
            const currentState = get();
            if (currentState.isAuthenticated) {
              // ✅ Verify session actually ended before clearing state
              supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
                if (!currentSession) {
                  set({ ...initialState, isLoading: false });
                }
              });
            }
          }
        });
      })(),

      /**
       * Login with email and password
       */
      login: async (credentials: LoginCredentials) => {
        // Validate credentials
        const validation = validateLoginCredentials(credentials.email, credentials.password);
        if (!validation.isValid) {
          return {
            success: false,
            error: validation.errors.email || validation.errors.password,
          };
        }

        set({ isLoading: true });

        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password,
          });

          if (error) {
            set({ isLoading: false });
            return {
              success: false,
              error:
                error.message === 'Invalid login credentials'
                  ? VALIDATION_MESSAGES.invalidCredentials
                  : error.message,
            };
          }

          // Fetch user profile
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();

          if (profileError || !profileData) {
            set({ isLoading: false });
            return {
              success: false,
              error: 'الملف الشخصي غير موجود',
            };
          }

          const user = profileRowToUser(profileData);

          set({
            user,
            session: data.session,
            isAuthenticated: true,
            isLoading: false,
          });

          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: VALIDATION_MESSAGES.networkError,
          };
        }
      },

      /**
       * Register a new user
       */
      register: async (data: RegisterData) => {
        // Validate registration data
        const validation = validateRegistration({
          email: data.email,
          password: data.password,
          confirmPassword: data.confirmPassword,
          fullName: data.fullName,
          arabicName: data.arabicName,
        });

        if (!validation.isValid) {
          return {
            success: false,
            error: Object.values(validation.errors)[0],
          };
        }

        set({ isLoading: true });

        try {
          // Create auth user
          const { data: authData, error: authError } = await supabase.auth.signUp({
            email: data.email,
            password: data.password,
            options: {
              data: {
                full_name: data.fullName,
                arabic_name: data.arabicName,
              },
            },
          });

          if (authError) {
            set({ isLoading: false });
            return {
              success: false,
              error:
                authError.message === 'User already registered'
                  ? VALIDATION_MESSAGES.emailTaken
                  : authError.message,
            };
          }

          if (!authData.user) {
            set({ isLoading: false });
            return {
              success: false,
              error: 'حدث خطأ غير متوقع',
            };
          }

          // Create profile
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const { error: profileError } = await (supabase.from('profiles') as any).insert([{
            id: authData.user.id,
            email: data.email,
            full_name: data.fullName,
            arabic_name: data.arabicName,
            stage: data.stage as 'primary' | 'preparatory' | 'secondary',
            grade: data.grade,
            points: 0,
            level: 1,
            created_at: new Date().toISOString(),
          }]);

          if (profileError) {
            set({ isLoading: false });
            return {
              success: false,
              error: 'فشل إنشاء الملف الشخصي',
            };
          }

          // Fetch the created profile
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .maybeSingle();

          if (profileData) {
            const user = profileRowToUser(profileData);
            set({
              user,
              session: authData.session,
              isAuthenticated: !!authData.session,
              isLoading: false,
            });
          } else {
            set({ isLoading: false });
          }

          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: VALIDATION_MESSAGES.networkError,
          };
        }
      },

      /**
       * Sign in with Google OAuth
       */
      signInWithGoogle: async () => {
        set({ isLoading: true });
        try {
          // ✅ Use fixed redirect URL to avoid port issues
          // Match this with your VITE_APP_URL in .env
          const redirectUrl = import.meta.env.VITE_APP_URL
            ? `${import.meta.env.VITE_APP_URL}/auth/callback`
            : `${window.location.origin}/auth/callback`;

          const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: redirectUrl,
            },
          });

          if (error) {
            set({ isLoading: false });
            return {
              success: false,
              error: error.message,
            };
          }

          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: VALIDATION_MESSAGES.networkError,
          };
        }
      },

      /**
       * Logout current user
       */
      logout: async () => {
        await supabase.auth.signOut();
        set(initialState);
      },

      /**
       * Refresh session from Supabase
       */
      refreshSession: async () => {
        try {
          const { data: { session }, error: sessionError } = await supabase.auth.getSession();

          if (sessionError || !session) {
            // ✅ If we already have authenticated user in store, don't wipe the state
            const currentState = get();
            if (!currentState.isAuthenticated) {
              set({ ...initialState, isLoading: false });
            } else {
              set({ isLoading: false });
            }
            return;
          }

          // Give Supabase a moment to replicate
          await new Promise(resolve => setTimeout(resolve, 150));

          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          if (profileData) {
            const user = profileRowToUser(profileData);
            set({
              user,
              session,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            // Profile doesn't exist yet - might be in progress on callback
            // ✅ Don't wipe authenticated state, AuthCallback will handle creation
            set({ isLoading: false });
          }
        } catch (error) {
          console.error('Error refreshing session:', error);
          set({ ...initialState, isLoading: false });
        }
      },

      /**
       * Update user profile
       */
      updateProfile: async (updates: Partial<User>) => {
        const { user } = get();
        if (!user) return;

        try {
          const { error } = await supabase
            .from('profiles')
            .update({
              full_name: updates.fullName,
              arabic_name: updates.arabicName,
              stage: updates.stage as string,
              grade: updates.grade as number,
              avatar_url: updates.avatarUrl ?? null,
            } as never)
            .eq('id', user.id);

          if (error) throw error;

          set((state) => ({
            user: state.user ? { ...state.user, ...updates } : null,
          }));
        } catch (error) {
          console.error('Error updating profile:', error);
        }
      },

      /**
       * Add points to user's total
       */
      addPoints: (points: number) => {
        const currentUser = get().user;
        if (!currentUser) return;

        const newPoints = currentUser.points + points;
        const newLevel = calculateLevelFromPoints(newPoints);

        set((state) => ({
          user: state.user
            ? {
                ...state.user,
                points: newPoints,
                level: newLevel,
              }
            : null,
        }));
      },

      /**
       * Set loading state
       */
      setIsLoading: (isLoading: boolean) => {
        set({ isLoading });
      },

      /**
       * Clear any error state
       */
      clearError: () => {
        // No explicit error state in this store
        // Errors are returned from actions
      },

      /**
       * Set session for OAuth callbacks
       */
      setSession: (user, session) => {
        set({
          user,
          session,
          isAuthenticated: true,
          isLoading: false,
        });
      },
    }),
    {
      name: 'eduquest_auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      // Hydration happens automatically on store initialization
      // The auth listener handles real-time events, not initial state restore
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
            console.error('Failed to rehydrate auth store:', error);
            state?.setIsLoading(false);
          } else {
            // After rehydration, set isLoading to false
            // The auth listener will handle updating auth state if session is valid
            state?.setIsLoading(false);
          }
        };
      },
    }
  )
);

/**
 * Calculate level from points
 */
function calculateLevelFromPoints(points: number): number {
  const thresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (points >= thresholds[i]) {
      return i + 1;
    }
  }
  return 1;
}

export default useAuthStore;
