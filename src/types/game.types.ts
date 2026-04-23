/**
 * @file Game type definitions
 * @description Types for games, questions, and game mechanics
 * @module game.types
 */

import type { UserStage } from './auth.types';

/**
 * Available subjects in the platform
 */
export type Subject = 'math' | 'arabic' | 'science' | 'english' | 'geography' | 'history';

/**
 * Available game types
 */
export type GameType =
  | 'ImageToText'
  | 'CardMatch'
  | 'TextToImage'
  | 'FillGrid'
  | 'MultipleChoice'
  | 'Ordering';

/**
 * Game difficulty levels
 */
export type Difficulty = 'easy' | 'medium' | 'hard';

/**
 * Question types
 */
export type QuestionType =
  | 'multiple-choice'
  | 'fill-blank'
  | 'match'
  | 'ordering'
  | 'image-select';

/**
 * Question option for multiple choice questions
 */
export interface QuestionOption {
  id: string;
  text: string;
  imageUrl?: string;
  isCorrect: boolean;
}

/**
 * Question interface
 * Represents a single question within a game
 */
export interface Question {
  /** Unique question identifier */
  id: string;
  /** Type of question */
  type: QuestionType;
  /** Question text/prompt */
  text: string;
  /** Arabic text for the question */
  arabicText?: string;
  /** Available answer options */
  options?: QuestionOption[];
  /** Correct answer */
  correctAnswer: string | string[];
  /** Optional image URL for the question */
  imageUrl?: string;
  /** Points awarded for correct answer */
  points: number;
  /** Optional hint text */
  hint?: string;
  /** Arabic hint text */
  arabicHint?: string;
}

/**
 * Game interface
 * Represents an educational game session
 */
export interface Game {
  /** Unique game identifier */
  id: string;
  /** Game title in English */
  title: string;
  /** Game title in Arabic */
  arabicTitle: string;
  /** Subject area */
  subject: Subject;
  /** Educational stage */
  stage: UserStage;
  /** Target grade level */
  grade: number;
  /** Type of game */
  gameType: GameType;
  /** Difficulty level */
  difficulty: Difficulty;
  /** Points rewarded for completion */
  pointsReward: number;
  /** Time limit in seconds (0 for no limit) */
  timeLimit: number;
  /** Game description */
  description: string;
  /** Arabic description */
  arabicDescription: string;
  /** Questions in the game */
  questions: Question[];
  /** Optional thumbnail image */
  thumbnailUrl?: string;
  /** Number of times played */
  playCount: number;
  /** Average score */
  averageScore?: number;
  /** Whether game is active/visible */
  isActive: boolean;
  /** Creation timestamp */
  createdAt: string;
}

/**
 * Game session result
 * Records a completed game session
 */
export interface GameSession {
  /** Unique session identifier */
  id: string;
  /** User ID */
  userId: string;
  /** Game ID */
  gameId: string;
  /** Score achieved */
  score: number;
  /** Maximum possible score */
  maxScore: number;
  /** Time taken in seconds */
  timeTaken: number;
  /** Number of correct answers */
  correctAnswers: number;
  /** Total questions */
  totalQuestions: number;
  /** Completion timestamp */
  completedAt: string;
}

/**
 * Game progress state during play
 */
export interface GameProgress {
  /** Current question index */
  currentQuestionIndex: number;
  /** User's answers so far */
  answers: Map<string, string | string[]>;
  /** Current score */
  score: number;
  /** Time elapsed in seconds */
  timeElapsed: number;
  /** Whether game is complete */
  isComplete: boolean;
  /** Whether game is paused */
  isPaused: boolean;
}
