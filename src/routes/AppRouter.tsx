/**
 * @file AppRouter component
 * @description Main application router with all route definitions
 * @module AppRouter
 */

import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '@lib/constants';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import { FullPageSpinner } from '@components/ui/Spinner';

// Lazy load pages for code splitting
const Landing = lazy(() => import('@pages/Landing'));
const Login = lazy(() => import('@pages/Login'));
const Register = lazy(() => import('@pages/Register'));
const ForgotPassword = lazy(() => import('@pages/ForgotPassword'));
const AuthCallback = lazy(() => import('@pages/AuthCallback'));
const Dashboard = lazy(() => import('@pages/Dashboard'));
const Profile = lazy(() => import('@pages/Profile'));
const Games = lazy(() => import('@pages/Games'));
const Play = lazy(() => import('@pages/Play'));
const Leaderboard = lazy(() => import('@pages/Leaderboard'));
const Admin = lazy(() => import('@pages/Admin'));
const NotFound = lazy(() => import('@pages/NotFound'));

/**
 * AppRouter component
 *
 * Defines all application routes with proper protection:
 * - Public routes: /, /login, /register
 * - Protected routes: /dashboard, /profile, /games, /play, /leaderboard, /admin
 * - 404 handler: *
 *
 * Uses React.lazy for code splitting and Suspense for loading states.
 */
function AppRouter() {
  return (
    <Suspense fallback={<FullPageSpinner message="جاري تحميل الصفحة..." />}>
      <Routes>
        {/* Public routes */}
        <Route
          path={ROUTES.home}
          element={
            <PublicRoute>
              <Landing />
            </PublicRoute>
          }
        />
        <Route
          path={ROUTES.login}
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path={ROUTES.register}
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* OAuth callback route - no PublicRoute wrapper to avoid redirect loop */}
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Forgot password route */}
        <Route
          path={ROUTES.forgotPassword}
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />

        {/* Protected routes */}
        <Route
          path={ROUTES.dashboard}
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.profile}
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/games/:subject"
          element={
            <ProtectedRoute>
              <Games />
            </ProtectedRoute>
          }
        />
        <Route
          path="/play/:gameId"
          element={
            <ProtectedRoute>
              <Play />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.leaderboard}
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.admin}
          element={
            <ProtectedRoute requireRole="admin">
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Redirect /games/* to /games */}
        <Route path="/games/*" element={<Navigate to={ROUTES.games} replace />} />

        {/* 404 handler */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRouter;
