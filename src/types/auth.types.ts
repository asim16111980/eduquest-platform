/**
 * @file Authentication type definitions
 * @description Types for user authentication state and user profile
 * @module auth.types
 */

import type { Session } from '@supabase/supabase-js';

/**
 * User stage in Egyptian education system
 */
export type UserStage = 'primary' | 'preparatory' | 'secondary';

/**
 * User grade level (1-12)
 */
export type UserGrade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * User profile interface
 * Represents a student in the Egyptian K-12 system
 */
export interface User {
  /** Unique user identifier */
  id: string;
  /** User's email address */
  email: string;
  /** User's full name in English */
  fullName: string;
  /** User's full name in Arabic */
  arabicName: string;
  /** Educational stage */
  stage: UserStage;
  /** Grade level (1-12) */
  grade: UserGrade;
  /** Optional avatar URL */
  avatarUrl?: string;
  /** Accumulated points from games */
  points: number;
  /** User's current level */
  level: number;
  /** Account creation timestamp */
  createdAt: string;
  /** User role for admin access */
  role?: 'user' | 'admin';
}

/**
 * Authentication state interface
 * Manages user session and authentication status
 */
export interface AuthState {
  /** Current authenticated user or null */
  user: User | null;
  /** Current Supabase session or null */
  session: Session | null;
  /** Loading state during auth operations */
  isLoading: boolean;
  /** Whether user is authenticated */
  isAuthenticated: boolean;
}

/**
 * Login form data
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Registration form data
 */
export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  arabicName: string;
  stage: UserStage;
  grade: UserGrade;
}
