/**
 * @file Type barrel exports
 * @description Central export point for all type definitions
 * @module types
 */

// Auth types
export type {
  User,
  AuthState,
  LoginCredentials,
  RegisterData,
  UserStage,
  UserGrade,
} from './auth.types';

// Game types
export type {
  Subject,
  GameType,
  Difficulty,
  QuestionType,
  QuestionOption,
  Question,
  Game,
  GameSession,
  GameProgress,
} from './game.types';

// User types
export type {
  Badge,
  UserBadge,
  UserStats,
  SubjectStats,
  LeaderboardEntry,
  UserProfile,
} from './user.types';
