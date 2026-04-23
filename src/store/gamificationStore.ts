/**
 * @file Gamification store
 * @description Points, levels, and badges system for EduQuest
 * @module gamificationStore
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Subject } from '../types';

// ============================================================================
// Gamification Constants
// ============================================================================

export const POINTS_CONFIG = {
  easyGameCompleted: 10,
  mediumGameCompleted: 20,
  hardGameCompleted: 35,
  perfectScoreBonus: 15,
  dailyLoginBonus: 5,
  streakBonus: 50, // 7-day streak
} as const;

export const LEVEL_THRESHOLDS = [
  { level: 1, min: 0, max: 99, name: 'مبتدئ', color: 'neutral' },
  { level: 2, min: 100, max: 249, name: 'متعلم', color: 'primary' },
  { level: 3, min: 250, max: 499, name: 'متقدم', color: 'success' },
  { level: 4, min: 500, max: 999, name: 'محترف', color: 'warning' },
  { level: 5, min: 1000, max: 1999, name: 'خبير', color: 'secondary' },
  { level: 6, min: 2000, max: Infinity, name: 'أسطورة', color: 'danger' },
] as const;

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedAt?: string;
}

export const BADGES: Badge[] = [
  {
    id: 'first-game',
    name: 'أول لعبة',
    description: 'أكمل أول لعبة بنجاح',
    icon: '🎮',
    color: 'primary',
  },
  {
    id: 'golden-star',
    name: 'النجم الذهبي',
    description: 'أكمل 5 ألعاب بنتيجة مثالية',
    icon: '⭐',
    color: 'warning',
  },
  {
    id: 'persistent',
    name: 'المثابر',
    description: 'سجل دخولك 7 أيام متتالية',
    icon: '🔥',
    color: 'danger',
  },
  {
    id: 'multi-talented',
    name: 'متعدد المواهب',
    description: 'العب في جميع المواد الستة',
    icon: '🌈',
    color: 'success',
  },
  {
    id: 'point-collector',
    name: 'جامع النقاط',
    description: 'اجمع 500 نقطة',
    icon: '💎',
    color: 'secondary',
  },
  {
    id: 'math-wizard',
    name: 'ساحر الرياضيات',
    description: 'أكمل 10 ألعاب رياضيات',
    icon: '📐',
    color: 'blue',
  },
  {
    id: 'science-explorer',
    name: 'مستكشف العلوم',
    description: 'أكمل 10 ألعاب علوم',
    icon: '🔬',
    color: 'teal',
  },
  {
    id: 'arabic-master',
    name: 'أديب اللغة',
    description: 'أكمل 10 ألعاب لغة عربية',
    icon: '📖',
    color: 'green',
  },
  {
    id: 'english-pro',
    name: 'محترف الإنجليزية',
    description: 'أكمل 10 ألعاب لغة إنجليزية',
    icon: '🌍',
    color: 'purple',
  },
  {
    id: 'history-buff',
    name: 'مؤرخ المستقبل',
    description: 'أكمل 10 ألعاب تاريخ',
    icon: '📜',
    color: 'amber',
  },
  {
    id: 'geography-expert',
    name: 'خبير الجغرافيا',
    description: 'أكمل 10 ألعاب جغرافيا',
    icon: '🗺️',
    color: 'orange',
  },
  {
    id: 'legendary',
    name: 'أسطورة EduQuest',
    description: 'وصل إلى المستوى 6',
    icon: '👑',
    color: 'danger',
  },
];

// ============================================================================
// Types
// ============================================================================

export interface GameSession {
  id: string;
  gameId: string;
  gameTitle: string;
  subject: Subject;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  maxScore: number;
  completed: boolean;
  duration: number;
  playedAt: string;
}

export interface GameStats {
  totalPoints: number;
  gamesCompleted: number;
  gamesPlayed: number;
  perfectGames: number;
  loginStreak: number;
  lastLoginDate: string | null;
  subjectsPlayed: Subject[];
  gamesBySubject: Record<Subject, number>;
  level: number;
}

export interface GamificationState {
  sessions: GameSession[];
  earnedBadges: string[];
  stats: GameStats;
  lastPlayedGameIds: string[];
}

export interface GamificationStore extends GamificationState {
  // Actions
  addGameSession: (session: Omit<GameSession, 'id' | 'playedAt'>) => { pointsEarned: number; newBadges: Badge[] };
  recordDailyLogin: () => { pointsEarned: number; streakBonus: boolean };
  getLevelInfo: (points?: number) => typeof LEVEL_THRESHOLDS[number];
  getProgressToNextLevel: () => { current: number; next: number; percentage: number; pointsNeeded: number };
  getRecentSessions: (limit?: number) => GameSession[];
  getSubjectStats: () => Array<{ subject: Subject; gamesCount: number; bestScore: number; avgScore: number }>;
  getEarnedBadges: () => Badge[];
  getUnearnedBadges: () => Badge[];
  getLeaderboard: (grade: number, limit?: number) => Array<{ name: string; points: number; avatar?: string }>;
}

// ============================================================================
// Helper Functions
// ============================================================================

function calculateLevel(points: number): typeof LEVEL_THRESHOLDS[number] {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (points >= LEVEL_THRESHOLDS[i].min) {
      return LEVEL_THRESHOLDS[i];
    }
  }
  return LEVEL_THRESHOLDS[0];
}

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function checkBadgeEligibility(badgeId: string, stats: GameStats): boolean {
  switch (badgeId) {
    case 'first-game':
      return stats.gamesCompleted >= 1;
    case 'golden-star':
      return stats.perfectGames >= 5;
    case 'persistent':
      return stats.loginStreak >= 7;
    case 'multi-talented':
      return stats.subjectsPlayed.length >= 6;
    case 'point-collector':
      return stats.totalPoints >= 500;
    case 'math-wizard':
      return stats.gamesBySubject.math >= 10;
    case 'science-explorer':
      return stats.gamesBySubject.science >= 10;
    case 'arabic-master':
      return stats.gamesBySubject.arabic >= 10;
    case 'english-pro':
      return stats.gamesBySubject.english >= 10;
    case 'history-buff':
      return stats.gamesBySubject.history >= 10;
    case 'geography-expert':
      return stats.gamesBySubject.geography >= 10;
    case 'legendary':
      return stats.level >= 6;
    default:
      return false;
  }
}

// ============================================================================
// Store Implementation
// ============================================================================

const initialStats: GameStats = {
  totalPoints: 0,
  gamesCompleted: 0,
  gamesPlayed: 0,
  perfectGames: 0,
  loginStreak: 0,
  lastLoginDate: null,
  subjectsPlayed: [],
  gamesBySubject: {
    math: 0,
    arabic: 0,
    science: 0,
    english: 0,
    geography: 0,
    history: 0,
  },
  level: 1,
};

const initialState: GamificationState = {
  sessions: [],
  earnedBadges: [],
  stats: initialStats,
  lastPlayedGameIds: [],
};

export const useGamificationStore = create<GamificationStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      /**
       * Add a new game session and update stats
       */
      addGameSession: (session) => {
        const state = get();
        let pointsEarned = 0;

        // Base points by difficulty
        switch (session.difficulty) {
          case 'easy':
            pointsEarned += POINTS_CONFIG.easyGameCompleted;
            break;
          case 'medium':
            pointsEarned += POINTS_CONFIG.mediumGameCompleted;
            break;
          case 'hard':
            pointsEarned += POINTS_CONFIG.hardGameCompleted;
            break;
        }

        // Perfect score bonus
        if (session.completed && session.score === session.maxScore) {
          pointsEarned += POINTS_CONFIG.perfectScoreBonus;
        }

        const newSession: GameSession = {
          ...session,
          id: generateSessionId(),
          playedAt: new Date().toISOString(),
        };

        // Update stats
        const newStats = { ...state.stats };
        newStats.totalPoints += pointsEarned;
        newStats.gamesPlayed += 1;

        // Track subject
        if (!newStats.subjectsPlayed.includes(session.subject)) {
          newStats.subjectsPlayed = [...newStats.subjectsPlayed, session.subject];
        }
        newStats.gamesBySubject = {
          ...newStats.gamesBySubject,
          [session.subject]: newStats.gamesBySubject[session.subject] + 1,
        };

        if (session.completed) {
          newStats.gamesCompleted += 1;
          if (session.score === session.maxScore) {
            newStats.perfectGames += 1;
          }
        }

        // Recalculate level
        const levelInfo = calculateLevel(newStats.totalPoints);
        newStats.level = levelInfo.level;

        // Update last played
        const lastPlayed = [session.gameId, ...state.lastPlayedGameIds]
          .filter((id, index, self) => self.indexOf(id) === index)
          .slice(0, 10);

        set({
          sessions: [...state.sessions, newSession],
          stats: newStats,
          lastPlayedGameIds: lastPlayed,
        });

        // Check for new badges
        const newBadges: Badge[] = [];
        BADGES.forEach((badge) => {
          if (!state.earnedBadges.includes(badge.id)) {
            if (checkBadgeEligibility(badge.id, newStats)) {
              newBadges.push({ ...badge, earnedAt: new Date().toISOString() });
            }
          }
        });

        if (newBadges.length > 0) {
          set({
            earnedBadges: [...state.earnedBadges, ...newBadges.map((b) => b.id)],
          });
        }

        return { pointsEarned, newBadges };
      },

      /**
       * Record daily login and check streak
       */
      recordDailyLogin: () => {
        const state = get();
        const today = new Date().toDateString();
        const lastLogin = state.stats.lastLoginDate
          ? new Date(state.stats.lastLoginDate).toDateString()
          : null;

        // Already logged in today
        if (lastLogin === today) {
          return { pointsEarned: 0, streakBonus: false };
        }

        // Check if consecutive day
        let newStreak = state.stats.loginStreak;
        if (lastLogin) {
          const lastDate = new Date(lastLogin);
          const todayDate = new Date(today);
          const diffDays = Math.floor(
            (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (diffDays === 1) {
            newStreak += 1;
          } else {
            newStreak = 1;
          }
        } else {
          newStreak = 1;
        }

        let pointsEarned = POINTS_CONFIG.dailyLoginBonus;
        let streakBonus = false;

        // Check for streak bonus
        if (newStreak % 7 === 0) {
          pointsEarned += POINTS_CONFIG.streakBonus;
          streakBonus = true;
        }

        const newStats = {
          ...state.stats,
          loginStreak: newStreak,
          lastLoginDate: new Date().toISOString(),
          totalPoints: state.stats.totalPoints + pointsEarned,
        };

        // Recalculate level
        const levelInfo = calculateLevel(newStats.totalPoints);
        newStats.level = levelInfo.level;

        set({ stats: newStats });

        return { pointsEarned, streakBonus };
      },

      /**
       * Get level info for given or current points
       */
      getLevelInfo: (points) => {
        const p = points ?? get().stats.totalPoints;
        return calculateLevel(p);
      },

      /**
       * Get progress to next level
       */
      getProgressToNextLevel: () => {
        const { totalPoints } = get().stats;
        const currentLevel = calculateLevel(totalPoints);
        const currentLevelIndex = LEVEL_THRESHOLDS.findIndex(
          (l) => l.level === currentLevel.level
        );

        // Check if max level
        if (currentLevelIndex === LEVEL_THRESHOLDS.length - 1) {
          return { current: totalPoints, next: totalPoints, percentage: 100, pointsNeeded: 0 };
        }

        const nextLevel = LEVEL_THRESHOLDS[currentLevelIndex + 1];
        const pointsInLevel = totalPoints - currentLevel.min;
        const pointsNeeded = nextLevel.min - currentLevel.min;
        const percentage = Math.min(100, Math.round((pointsInLevel / pointsNeeded) * 100));

        return {
          current: totalPoints,
          next: nextLevel.min,
          percentage,
          pointsNeeded: nextLevel.min - totalPoints,
        };
      },

      /**
       * Get recent game sessions
       */
      getRecentSessions: (limit = 10) => {
        return get().sessions
          .slice()
          .sort((a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime())
          .slice(0, limit);
      },

      /**
       * Get stats per subject
       */
      getSubjectStats: () => {
        const { sessions } = get();
        const subjects: Subject[] = ['math', 'arabic', 'science', 'english', 'geography', 'history'];

        return subjects.map((subject) => {
          const subjectSessions = sessions.filter((s) => s.subject === subject);
          const gamesCount = subjectSessions.length;

          if (gamesCount === 0) {
            return { subject, gamesCount: 0, bestScore: 0, avgScore: 0 };
          }

          const scores = subjectSessions.map((s) => (s.score / s.maxScore) * 100);
          const bestScore = Math.max(...scores);
          const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

          return { subject, gamesCount, bestScore, avgScore };
        });
      },

      /**
       * Get all earned badges with details
       */
      getEarnedBadges: () => {
        const { earnedBadges } = get();
        return BADGES.filter((b) => earnedBadges.includes(b.id));
      },

      /**
       * Get unearned badges
       */
      getUnearnedBadges: () => {
        const { earnedBadges } = get();
        return BADGES.filter((b) => !earnedBadges.includes(b.id));
      },

      /**
       * Get mock leaderboard
       */
      getLeaderboard: (_grade, limit = 5) => {
        // Mock data - would fetch from Supabase
        const mockLeaderboard = [
          { name: 'أحمد محمد', points: 1250, avatar: '👦' },
          { name: 'سارة أحمد', points: 1180, avatar: '👧' },
          { name: 'محمد علي', points: 1050, avatar: '👦' },
          { name: 'فاطمة حسن', points: 980, avatar: '👧' },
          { name: 'عمر خالد', points: 890, avatar: '👦' },
        ];

        return mockLeaderboard.slice(0, limit);
      },
    }),
    {
      name: 'eduquest_gamification',
      partialize: (state) => ({
        sessions: state.sessions.slice(-50),
        earnedBadges: state.earnedBadges,
        stats: state.stats,
        lastPlayedGameIds: state.lastPlayedGameIds,
      }),
    }
  )
);

export default useGamificationStore;
