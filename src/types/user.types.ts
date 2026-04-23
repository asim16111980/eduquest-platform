/**
 * @file Extended user type definitions
 * @description Additional types for user profiles, badges, and achievements
 * @module user.types
 */

import type { User, UserStage, UserGrade } from './auth.types';
import type { Subject } from './game.types';

/**
 * User badge/achievement
 */
export interface Badge {
  /** Unique badge identifier */
  id: string;
  /** Badge name in English */
  name: string;
  /** Badge name in Arabic */
  arabicName: string;
  /** Badge description */
  description: string;
  /** Arabic description */
  arabicDescription: string;
  /** Badge icon URL or emoji */
  iconUrl: string;
  /** Badge color */
  color: string;
  /** Criteria for earning the badge */
  criteria: string;
  /** Arabic criteria */
  arabicCriteria: string;
  /** Badge category */
  category: 'achievement' | 'streak' | 'subject' | 'social' | 'special';
  /** Rarity level */
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

/**
 * User's earned badge with metadata
 */
export interface UserBadge {
  /** Unique identifier */
  id: string;
  /** User ID */
  userId: string;
  /** Badge ID */
  badgeId: string;
  /** Badge data */
  badge: Badge;
  /** When the badge was earned */
  earnedAt: string;
  /** Optional context about how it was earned */
  context?: string;
}

/**
 * User statistics
 */
export interface UserStats {
  /** Total games played */
  totalGamesPlayed: number;
  /** Total points earned */
  totalPoints: number;
  /** Current streak (days) */
  currentStreak: number;
  /** Longest streak */
  longestStreak: number;
  /** Average score percentage */
  averageScorePercentage: number;
  /** Best score in any game */
  bestScore: number;
  /** Total time spent playing (seconds) */
  totalTimePlayed: number;
  /** Games completed */
  gamesCompleted: number;
  /** Subject-specific stats */
  subjectStats: Record<Subject, SubjectStats>;
}

/**
 * Subject-specific statistics
 */
export interface SubjectStats {
  /** Games played in this subject */
  gamesPlayed: number;
  /** Average score in this subject */
  averageScore: number;
  /** Best score in this subject */
  bestScore: number;
  /** Total points earned in this subject */
  totalPoints: number;
}

/**
 * User leaderboard entry
 */
export interface LeaderboardEntry {
  /** User ID */
  userId: string;
  /** User's full name */
  fullName: string;
  /** User's Arabic name */
  arabicName: string;
  /** User's avatar URL */
  avatarUrl?: string;
  /** User's grade */
  grade: UserGrade;
  /** User's stage */
  stage: UserStage;
  /** Total points */
  points: number;
  /** Level */
  level: number;
  /** Rank */
  rank: number;
  /** Subject filter (optional) */
  subject?: Subject;
}

/**
 * Extended user profile with all relations
 */
export interface UserProfile extends User {
  /** User's badges */
  badges: UserBadge[];
  /** User's statistics */
  stats: UserStats;
  /** Recent game sessions */
  recentSessions: Array<{
    gameId: string;
    gameTitle: string;
    arabicGameTitle: string;
    score: number;
    completedAt: string;
  }>;
}
