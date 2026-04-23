/**
 * @file PublicRoute component
 * @description Route wrapper for public-only pages (redirects if authenticated)
 * @module PublicRoute
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@lib/constants';
import { FullPageSpinner } from '@components/ui/Spinner';

/**
 * PublicRoute component props
 */
export interface PublicRouteProps {
  /** Children to render if not authenticated */
  children: React.ReactNode;
}

/**
 * PublicRoute component
 *
 * Redirects authenticated users to dashboard.
 * Used for login/register pages that should only be accessible to guests.
 *
 * @example
 * ```tsx
 * <PublicRoute>
 *   <Login />
 * </PublicRoute>
 *
 * <PublicRoute>
 *   <Register />
 * </PublicRoute>
 * ```
 */
function PublicRoute({ children }: PublicRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading spinner while checking auth state
  if (isLoading) {
    return <FullPageSpinner message="جاري التحميل..." />;
  }

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  // Render children if not authenticated
  return <>{children}</>;
}

export default PublicRoute;
