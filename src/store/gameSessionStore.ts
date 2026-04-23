/**
 * @file Game Session Store
 * @description Active game session state with persistence
 * @module gameSessionStore
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Game, Question } from '../types';

export interface UserAnswer {
  questionId: string;
  answer: string | string[];
  isCorrect: boolean;
  timeSpent: number;
}

export interface GameSessionState {
  // Session info
  sessionId: string | null;
  game: Game | null;
  userId: string | null;

  // Progress
  currentQuestionIndex: number;
  answers: Map<string, UserAnswer>;
  startTime: number | null;
  endTime: number | null;
  isPaused: boolean;
  isComplete: boolean;

  // Timer
  timeRemaining: number;
  totalPausedTime: number;
  lastPauseTime: number | null;
}

interface GameSessionStore extends GameSessionState {
  // Actions
  startSession: (game: Game, userId: string) => void;
  submitAnswer: (questionId: string, answer: string | string[], isCorrect: boolean) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  endSession: () => void;
  resetSession: () => void;

  // Timer
  tick: () => void;

  // Getters
  getCurrentQuestion: () => Question | null;
  getQuestionAnswer: (questionId: string) => UserAnswer | undefined;
  getSessionStats: () => {
    totalQuestions: number;
    answeredQuestions: number;
    correctAnswers: number;
    score: number;
    timeTaken: number;
    accuracy: number;
  } | null;
}

const initialState: GameSessionState = {
  sessionId: null,
  game: null,
  userId: null,
  currentQuestionIndex: 0,
  answers: new Map(),
  startTime: null,
  endTime: null,
  isPaused: false,
  isComplete: false,
  timeRemaining: 0,
  totalPausedTime: 0,
  lastPauseTime: null,
};

export const useGameSessionStore = create<GameSessionStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      startSession: (game, userId) => {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        set({
          sessionId,
          game,
          userId,
          currentQuestionIndex: 0,
          answers: new Map(),
          startTime: Date.now(),
          endTime: null,
          isPaused: false,
          isComplete: false,
          timeRemaining: game.timeLimit || 0,
          totalPausedTime: 0,
          lastPauseTime: null,
        });
      },

      submitAnswer: (questionId, answer, isCorrect) => {
        const state = get();
        if (state.isComplete || state.isPaused) return;

        const timeSpent = state.startTime
          ? Math.floor((Date.now() - state.startTime - state.totalPausedTime) / 1000)
          : 0;

        const newAnswers = new Map(state.answers);
        newAnswers.set(questionId, { questionId, answer, isCorrect, timeSpent });

        set({ answers: newAnswers });
      },

      nextQuestion: () => {
        const state = get();
        if (!state.game) return;

        const nextIndex = state.currentQuestionIndex + 1;
        if (nextIndex < state.game.questions.length) {
          set({ currentQuestionIndex: nextIndex });
        } else {
          get().endSession();
        }
      },

      previousQuestion: () => {
        const state = get();
        if (state.currentQuestionIndex > 0) {
          set({ currentQuestionIndex: state.currentQuestionIndex - 1 });
        }
      },

      pauseSession: () => {
        const state = get();
        if (!state.isPaused) {
          set({
            isPaused: true,
            lastPauseTime: Date.now(),
          });
        }
      },

      resumeSession: () => {
        const state = get();
        if (state.isPaused && state.lastPauseTime) {
          const pausedDuration = Date.now() - state.lastPauseTime;
          set({
            isPaused: false,
            totalPausedTime: state.totalPausedTime + pausedDuration,
            lastPauseTime: null,
          });
        }
      },

      endSession: () => {
        set({
          isComplete: true,
          endTime: Date.now(),
        });
      },

      resetSession: () => {
        set({ ...initialState });
      },

      tick: () => {
        const state = get();
        if (state.isPaused || state.isComplete || !state.game?.timeLimit) return;

        const newTimeRemaining = Math.max(0, state.timeRemaining - 1);
        set({ timeRemaining: newTimeRemaining });

        if (newTimeRemaining === 0) {
          get().endSession();
        }
      },

      getCurrentQuestion: () => {
        const state = get();
        if (!state.game) return null;
        return state.game.questions[state.currentQuestionIndex] || null;
      },

      getQuestionAnswer: (questionId) => {
        return get().answers.get(questionId);
      },

      getSessionStats: () => {
        const state = get();
        if (!state.game || !state.startTime) return null;

        const answers = Array.from(state.answers.values());
        const correctAnswers = answers.filter((a) => a.isCorrect).length;
        const timeTaken = state.endTime
          ? Math.floor((state.endTime - state.startTime - state.totalPausedTime) / 1000)
          : Math.floor((Date.now() - state.startTime - state.totalPausedTime) / 1000);

        // Calculate score based on correct answers and time
        const basePoints = state.game.pointsReward || 0;
        const correctRatio = correctAnswers / state.game.questions.length;
        const timeBonus = state.game.timeLimit
          ? Math.max(0, 1 - timeTaken / state.game.timeLimit) * basePoints * 0.3
          : 0;
        const score = Math.round(basePoints * correctRatio + timeBonus);

        return {
          totalQuestions: state.game.questions.length,
          answeredQuestions: answers.length,
          correctAnswers,
          score: Math.min(score, basePoints),
          timeTaken,
          accuracy: Math.round((correctAnswers / state.game.questions.length) * 100),
        };
      },
    }),
    {
      name: 'eduquest-game-session',
      partialize: (state) => ({
        sessionId: state.sessionId,
        game: state.game,
        userId: state.userId,
        currentQuestionIndex: state.currentQuestionIndex,
        answers: Array.from(state.answers.entries()),
        startTime: state.startTime,
        endTime: state.endTime,
        isPaused: state.isPaused,
        isComplete: state.isComplete,
        timeRemaining: state.timeRemaining,
        totalPausedTime: state.totalPausedTime,
      }),
      onRehydrateStorage: () => (state) => {
        // Convert answers back to Map when rehydrating
        if (state && Array.isArray(state.answers)) {
          state.answers = new Map(state.answers);
        }
      },
    }
  )
);
