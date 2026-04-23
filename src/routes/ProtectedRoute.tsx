/**
 * @file ProtectedRoute component
 * @description Route wrapper that requires authentication
 * @module ProtectedRoute
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, useHasRole } from '@hooks/useAuth';
import { ROUTES } from '@lib/constants';
import { FullPageSpinner } from '@components/ui/Spinner';

/**
 * ProtectedRoute component props
 */
export interface ProtectedRouteProps {
  /** Children to render if authenticated */
  children: React.ReactNode;
  /** Require specific role (future use) */
  requireRole?: string;
}

/**
 * ProtectedRoute component
 *
 * Redirects unauthenticated users to login page.
 * Preserves the intended destination in location state.
 *
 * @example
 * ```tsx
 * <ProtectedRoute>
 *   <Dashboard />
 * </ProtectedRoute>
 *
 * <ProtectedRoute requireRole="admin">
 *   <AdminPanel />
 * </ProtectedRoute>
 * ```
 */
function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const hasRole = useHasRole(requireRole);

  // Debug logging
  console.log('ProtectedRoute:', { isLoading, isAuthenticated, userId: user?.id, path: location.pathname });

  // Show loading spinner while checking auth state
  if (isLoading) {
    console.log('ProtectedRoute: Showing loading spinner');
    return <FullPageSpinner message="جاري التحميل..." />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    console.log('ProtectedRoute: Not authenticated, redirecting to login');
    return (
      <Navigate
        to={ROUTES.login}
        state={{ from: location }}
        replace
      />
    );
  }

  // Check role requirement
  if (requireRole && !hasRole) {
    console.log('ProtectedRoute: User lacks required role');
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  // Render children if authenticated
  console.log('ProtectedRoute: Rendering children');
  return <>{children}</>;
}

export default ProtectedRoute;
