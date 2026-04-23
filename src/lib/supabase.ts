/**
 * @file Supabase client configuration
 * @description Initializes and exports the Supabase client for backend services
 * @module supabase
 */

import { createClient } from '@supabase/supabase-js';
import type { User } from '../types';

/**
 * Supabase URL from environment variables
 * Must be set in .env file as VITE_SUPABASE_URL
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

/**
 * Supabase anonymous key from environment variables
 * Must be set in .env file as VITE_SUPABASE_ANON_KEY
 */
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Validate environment variables in development
 */
if (import.meta.env.DEV) {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
      '⚠️ Supabase credentials not found. Please create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
    );
  }
}

/**
 * Custom types for Supabase database
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          arabic_name: string;
          stage: 'primary' | 'preparatory' | 'secondary';
          grade: number;
          avatar_url: string | null;
          points: number;
          level: number;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          arabic_name: string;
          stage: 'primary' | 'preparatory' | 'secondary';
          grade: number;
          avatar_url?: string | null;
          points?: number;
          level?: number;
          created_at?: string;
        };
        Update: {
          email?: string;
          full_name?: string;
          arabic_name?: string;
          stage?: 'primary' | 'preparatory' | 'secondary';
          grade?: number;
          avatar_url?: string | null;
          points?: number;
          level?: number;
        };
      };
      games: {
        Row: {
          id: string;
          title: string;
          arabic_title: string;
          subject: string;
          stage: string;
          grade: number;
          game_type: string;
          difficulty: 'easy' | 'medium' | 'hard';
          points_reward: number;
          time_limit: number;
          description: string;
          arabic_description: string;
          thumbnail_url: string | null;
          is_active: boolean;
          created_at: string;
        };
      };
      questions: {
        Row: {
          id: string;
          game_id: string;
          type: string;
          text: string;
          arabic_text: string | null;
          options: Record<string, unknown> | null;
          correct_answer: string;
          image_url: string | null;
          points: number;
          hint: string | null;
          arabic_hint: string | null;
        };
      };
      game_sessions: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          score: number;
          max_score: number;
          time_taken: number;
          correct_answers: number;
          total_questions: number;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          game_id: string;
          score: number;
          max_score: number;
          time_taken: number;
          correct_answers: number;
          total_questions: number;
          completed_at?: string;
        };
      };
      badges: {
        Row: {
          id: string;
          name: string;
          arabic_name: string;
          description: string;
          arabic_description: string;
          icon_url: string;
          color: string;
          criteria: string;
          arabic_criteria: string;
          category: string;
          rarity: string;
        };
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          earned_at: string;
          context: string | null;
        };
      };
    };
  };
}

/**
 * Create Supabase client instance
 * Handles authentication, database, and storage
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce', // ✅ PKCE flow - more secure, no cookie stripping
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
    storageKey: 'sb-education-auth', // ✅ Different key to avoid conflict with Zustand
  },
  global: {
    headers: {
      'X-Application-Name': 'EduQuest',
    },
  },
});

/**
 * Helper function to convert Supabase profile row to User type
 */
export function profileRowToUser(row: Database['public']['Tables']['profiles']['Row']): User {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    arabicName: row.arabic_name,
    stage: row.stage,
    grade: row.grade as User['grade'],
    avatarUrl: row.avatar_url ?? undefined,
    points: row.points,
    level: row.level,
    createdAt: row.created_at,
  };
}

/**
 * Helper function to convert User to Supabase profile insert
 */
export function userToProfileInsert(user: User): Database['public']['Tables']['profiles']['Insert'] {
  return {
    id: user.id,
    email: user.email,
    full_name: user.fullName,
    arabic_name: user.arabicName,
    stage: user.stage,
    grade: user.grade,
    avatar_url: user.avatarUrl ?? null,
    points: user.points,
    level: user.level,
    created_at: user.createdAt,
  };
}

export default supabase;
