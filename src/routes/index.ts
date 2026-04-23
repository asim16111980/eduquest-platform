/**
 * @file Routes barrel exports
 * @description Central export point for all routing components
 * @module routes
 */

export { default as AppRouter } from './AppRouter';
export { default as ProtectedRoute } from './ProtectedRoute';
export { default as PublicRoute } from './PublicRoute';

export type { ProtectedRouteProps } from './ProtectedRoute';
export type { PublicRouteProps } from './PublicRoute';
