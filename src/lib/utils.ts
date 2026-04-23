/**
 * @file Utility functions
 * @description Common utility functions used throughout the application
 * @module utils
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { POINTS, STAGES, SUBJECTS, DIFFICULTIES } from './constants';
import type { Subject, Difficulty, UserStage } from '../types';

/**
 * Tailwind CSS class merger
 * Combines clsx for conditional classes with tailwind-merge for deduplication
 *
 * @example
 * cn('px-4', 'px-6') // 'px-6'
 * cn('text-red-500', isError && 'text-danger-500')
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format number with Arabic-Indic numerals for display
 *
 * @param num - Number to format
 * @param useArabicNumerals - Whether to use Arabic-Indic numerals
 * @returns Formatted number string
 */
export function formatNumber(num: number, useArabicNumerals = true): string {
  if (!useArabicNumerals) {
    return num.toString();
  }

  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num
    .toString()
    .split('')
    .map((char) => (char >= '0' && char <= '9' ? arabicNumerals[parseInt(char)] : char))
    .join('');
}

/**
 * Format points with proper styling
 *
 * @param points - Points value
 * @param useArabicNumerals - Whether to use Arabic-Indic numerals
 * @returns Formatted points string
 */
export function formatPoints(points: number, useArabicNumerals = true): string {
  return `${formatNumber(points, useArabicNumerals)} نقطة`;
}

/**
 * Format time in seconds to MM:SS format
 *
 * @param seconds - Time in seconds
 * @returns Formatted time string (MM:SS)
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format relative time (e.g., "منذ ساعتين")
 *
 * @param date - Date to format
 * @returns Arabic relative time string
 */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) {
    return 'الآن';
  } else if (diffMins < 60) {
    return `منذ ${formatNumber(diffMins)} دقائق`;
  } else if (diffHours < 24) {
    return `منذ ${formatNumber(diffHours)} ساعات`;
  } else if (diffDays === 1) {
    return 'أمس';
  } else if (diffDays < 7) {
    return `منذ ${formatNumber(diffDays)} أيام`;
  } else {
    return then.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}

/**
 * Get stage label by stage key
 *
 * @param stage - Stage key
 * @returns Arabic stage label
 */
export function getStageLabel(stageKey: UserStage): string {
  const stage = STAGES[stageKey as keyof typeof STAGES];
  return stage?.label || '';
}

/**
 * Get stage color by stage key
 *
 * @param stage - Stage key
 * @returns Tailwind color name
 */
export function getStageColor(stageKey: UserStage): string {
  const stage = STAGES[stageKey as keyof typeof STAGES];
  return stage?.color || 'neutral';
}

/**
 * Get subject label by subject key
 *
 * @param subject - Subject key
 * @returns Arabic subject label
 */
export function getSubjectLabel(subject: Subject): string {
  return SUBJECTS[subject].label;
}

/**
 * Get subject icon by subject key
 *
 * @param subject - Subject key
 * @returns Subject emoji icon
 */
export function getSubjectIcon(subject: Subject): string {
  return SUBJECTS[subject].icon;
}

/**
 * Get subject color by subject key
 *
 * @param subject - Subject key
 * @returns Tailwind color name
 */
export function getSubjectColor(subject: Subject): string {
  return SUBJECTS[subject].color;
}

/**
 * Get difficulty label by difficulty key
 *
 * @param difficulty - Difficulty key
 * @returns Arabic difficulty label
 */
export function getDifficultyLabel(difficulty: Difficulty): string {
  return DIFFICULTIES[difficulty].label;
}

/**
 * Get difficulty color by difficulty key
 *
 * @param difficulty - Difficulty key
 * @returns Tailwind color name
 */
export function getDifficultyColor(difficulty: Difficulty): string {
  return DIFFICULTIES[difficulty].color;
}

/**
 * Calculate user level from total points
 *
 * @param points - Total points
 * @returns User level (1-10)
 */
export function calculateLevel(points: number): number {
  const thresholds = POINTS.levelThresholds;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (points >= thresholds[i]) {
      return i + 1;
    }
  }
  return 1;
}

/**
 * Calculate progress to next level as percentage
 *
 * @param points - Current points
 * @param level - Current level
 * @returns Progress percentage (0-100)
 */
export function calculateLevelProgress(points: number, level: number): number {
  const thresholds = POINTS.levelThresholds;
  const currentThreshold = thresholds[level - 1] ?? 0;
  const nextThreshold = thresholds[level] ?? points;

  if (nextThreshold === currentThreshold) {
    return 100;
  }

  const progress = ((points - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
  return Math.min(100, Math.max(0, progress));
}

/**
 * Calculate score with streak bonus
 *
 * @param baseScore - Base score
 * @param streak - Current streak count
 * @returns Score with bonus applied
 */
export function calculateScoreWithBonus(baseScore: number, streak: number): number {
  let multiplier = 1;

  if (streak >= 10) {
    multiplier = POINTS.streakBonus[10];
  } else if (streak >= 5) {
    multiplier = POINTS.streakBonus[5];
  } else if (streak >= 3) {
    multiplier = POINTS.streakBonus[3];
  }

  return Math.floor(baseScore * multiplier);
}

/**
 * Truncate text with ellipsis
 *
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '...';
}

/**
 * Generate a random ID
 *
 * @param length - ID length (default: 10)
 * @returns Random alphanumeric string
 */
export function generateId(length = 10): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Check if value is null or undefined
 */
export function isNullOrUndefined(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

/**
 * Sleep for a specified duration
 *
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after delay
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce function
 *
 * @param func - Function to debounce
 * @param wait - Wait time in ms
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

export default {
  cn,
  formatNumber,
  formatPoints,
  formatTime,
  formatRelativeTime,
  getStageLabel,
  getStageColor,
  getSubjectLabel,
  getSubjectIcon,
  getSubjectColor,
  getDifficultyLabel,
  getDifficultyColor,
  calculateLevel,
  calculateLevelProgress,
  calculateScoreWithBonus,
  truncateText,
  generateId,
  isNullOrUndefined,
  sleep,
  debounce,
};
