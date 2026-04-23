/**
 * @file AuthCallback page
 * @description Handles OAuth callback from providers like Google
 * @module AuthCallback
 */

import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase, profileRowToUser } from '@lib/supabase';
import { ROUTES } from '@lib/constants';
import { useToast } from '@hooks/useToast';
import useAuthStore from '@store/authStore';

/**
 * AuthCallback component
 *
 * This page handles the OAuth callback from Google and other providers.
 * After the user authenticates with the provider, they are redirected here
 * where we complete the session setup.
 *
 * NOTE: This route must NOT be wrapped in PublicRoute or ProtectedRoute
 * to avoid redirect loops during OAuth flow.
 */
function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { error: toastError } = useToast();
  const setSession = useAuthStore((state) => state.setSession);
  const setIsLoading = useAuthStore((state) => state.setIsLoading);

  useEffect(() => {
    // ✅ Temporarily override auth listener to prevent race condition
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      // Empty handler - we handle everything here
    });

    const handleCallback = async () => {
      try {
        setIsLoading(true);

        // ✅ Use getSession() - Supabase handles PKCE exchange automatically
        // when detectSessionInUrl: true and code is in URL
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error || !session) {
          console.error('OAuth callback - no session:', error);
          toastError('خطأ', 'فشل تسجيل الدخول. يرجى المحاولة مجدداً');
          navigate(ROUTES.login, { replace: true });
          return;
        }

        // Session retrieved successfully - Supabase already exchanged the PKCE code
        console.log('Session retrieved via getSession()');

        // Check if profile exists
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        // If profile doesn't exist, create it
        if (!profileData) {
          const email = session.user.email || '';
          const fullName = session.user.user_metadata?.full_name ||
                          session.user.user_metadata?.name ||
                          email.split('@')[0];

          const stage = 'primary' as const;
          const grade = 1;

          const { error: insertError } = await (supabase.from('profiles') as any).insert([{
            id: session.user.id,
            email,
            full_name: fullName,
            arabic_name: fullName,
            stage,
            grade,
            points: 0,
            level: 1,
            created_at: new Date().toISOString(),
          }]);

          if (insertError) {
            console.error('Error creating profile:', insertError);
            toastError('خطأ', 'فشل إنشاء الملف الشخصي');
            navigate(ROUTES.login, { replace: true });
            return;
          }

          // Fetch the newly created profile
          const { data: newProfileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          if (newProfileData) {
            const user = profileRowToUser(newProfileData);
            setSession(user, session);
            console.log('New user profile created, navigating to dashboard');
            navigate(ROUTES.dashboard, { replace: true });
            return;
          }
        } else {
          // Profile exists, update auth store
          const user = profileRowToUser(profileData);
          setSession(user, session);
          console.log('Existing user, navigating to dashboard');
          navigate(ROUTES.dashboard, { replace: true });
          return;
        }

        // Fallback redirect
        navigate(ROUTES.login, { replace: true });
      } catch (error) {
        console.error('OAuth callback error:', error);
        toastError('خطأ', 'حدث خطأ غير متوقع');
        navigate(ROUTES.login, { replace: true });
      } finally {
        // ✅ Unsubscribe - let the global listener take over again
        subscription.unsubscribe();
      }
    };

    handleCallback();
  }, [navigate, toastError, searchParams, setSession, setIsLoading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-lg text-neutral-700 font-medium">جاري تسجيل الدخول...</p>
        <p className="text-sm text-neutral-500 mt-2">يرجى الانتظار</p>
      </div>
    </div>
  );
}

export default AuthCallback;
