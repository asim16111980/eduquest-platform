/**
 * @file Game store
 * @description Zustand store for managing game state and progress
 * @module gameStore
 */

import { create } from 'zustand';
import type { Game, GameProgress, GameSession, Subject, Difficulty, Question } from '../types';

/**
 * Filter options for games list
 */
export interface GameFilters {
  subject?: Subject;
  stage?: 'primary' | 'preparatory' | 'secondary';
  grade?: number;
  difficulty?: Difficulty;
  gameType?: string;
  search?: string;
}

/**
 * Game store state interface
 */
interface GameStore {
  // Games list
  games: Game[];
  isLoadingGames: boolean;
  gamesError?: string;

  // Current game
  currentGame: Game | null;
  gameProgress: GameProgress | null;

  // Actions - Games list
  fetchGames: (filters?: GameFilters) => Promise<void>;
  fetchGameById: (id: string) => Promise<Game | null>;

  // Actions - Current game
  startGame: (game: Game) => void;
  answerQuestion: (questionId: string, answer: string | string[]) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  completeGame: (score: number, timeTaken: number) => GameSession | null;
  resetGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  updateTimer: (timeElapsed: number) => void;

  // Game history
  recentSessions: GameSession[];
  addSession: (session: GameSession) => void;

  // Favorites
  favoriteGameIds: string[];
  toggleFavorite: (gameId: string) => void;
}

/**
 * Initial game progress state
 */
function createInitialProgress(): GameProgress {
  return {
    currentQuestionIndex: 0,
    answers: new Map(),
    score: 0,
    timeElapsed: 0,
    isComplete: false,
    isPaused: false,
  };
}

/**
 * Game store
 * Manages current game, score, progress, and history
 */
export const useGameStore = create<GameStore>((set, get) => ({
  // Games list
  games: [],
  isLoadingGames: false,

  // Current game
  currentGame: null,
  gameProgress: null,

  // Fetch games list
  fetchGames: async (filters?: GameFilters) => {
    set({ isLoadingGames: true, gamesError: undefined });

    try {
      const { supabase } = await import('@lib/supabase');

      let query = supabase.from('games').select('*').eq('is_active', true);

      if (filters?.subject) {
        query = query.eq('subject', filters.subject);
      }

      if (filters?.stage) {
        query = query.eq('stage', filters.stage);
      }

      if (filters?.grade) {
        query = query.eq('grade', filters.grade);
      }

      if (filters?.difficulty) {
        query = query.eq('difficulty', filters.difficulty);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Transform data to match Game type
      const games: Game[] = ((data as Array<{
        id: string;
        title: string;
        arabic_title: string;
        subject: string;
        stage: string;
        grade: number;
        game_type: string;
        difficulty: string;
        points_reward: number;
        time_limit: number;
        description: string;
        arabic_description: string;
        thumbnail_url: string | null;
        is_active: boolean;
        created_at: string;
      }>) || []).map((row) => ({
        id: row.id,
        title: row.title,
        arabicTitle: row.arabic_title,
        subject: row.subject as Subject,
        stage: row.stage as 'primary' | 'preparatory' | 'secondary',
        grade: row.grade,
        gameType: row.game_type as Game['gameType'],
        difficulty: row.difficulty as Difficulty,
        pointsReward: row.points_reward,
        timeLimit: row.time_limit,
        description: row.description,
        arabicDescription: row.arabic_description,
        thumbnailUrl: row.thumbnail_url ?? undefined,
        questions: [], // Will be loaded separately
        playCount: 0,
        isActive: row.is_active,
        createdAt: row.created_at,
      }));

      set({ games, isLoadingGames: false });
    } catch (error) {
      console.error('Error fetching games:', error);
      set({
        isLoadingGames: false,
        gamesError: 'فشل تحميل الألعاب',
      });
    }
  },

  // Fetch single game with questions
  fetchGameById: async (id: string) => {
    try {
      const { supabase } = await import('@lib/supabase');

      // Fetch game details
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .select('*')
        .eq('id', id)
        .single();

      if (gameError || !gameData) return null;

      // Fetch questions
      const { data: questionsData, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('game_id', id)
        .order('id');

      if (questionsError) {
        console.error('Error fetching questions:', questionsError);
      }

      const questions: Question[] = ((questionsData as Array<{
        id: string;
        type: string;
        text: string;
        arabic_text: string | null;
        options: Record<string, unknown> | null;
        correct_answer: string;
        image_url: string | null;
        points: number;
        hint: string | null;
        arabic_hint: string | null;
      }>) || []).map((q) => ({
        id: q.id,
        type: q.type as Question['type'],
        text: q.text,
        arabicText: q.arabic_text ?? undefined,
        options: q.options ? Object.entries(q.options).map(([key, value]) => ({
          id: key,
          text: String(value),
          isCorrect: false,
        })) : undefined,
        correctAnswer: q.correct_answer,
        imageUrl: q.image_url ?? undefined,
        points: q.points,
        hint: q.hint ?? undefined,
        arabicHint: q.arabic_hint ?? undefined,
      }));

      const gameDataTyped = gameData as {
        id: string;
        title: string;
        arabic_title: string;
        subject: string;
        stage: string;
        grade: number;
        game_type: string;
        difficulty: string;
        points_reward: number;
        time_limit: number;
        description: string;
        arabic_description: string;
        thumbnail_url: string | null;
        is_active: boolean;
        created_at: string;
      };

      const game: Game = {
        id: gameDataTyped.id,
        title: gameDataTyped.title,
        arabicTitle: gameDataTyped.arabic_title,
        subject: gameDataTyped.subject as Subject,
        stage: gameDataTyped.stage as 'primary' | 'preparatory' | 'secondary',
        grade: gameDataTyped.grade,
        gameType: gameDataTyped.game_type as Game['gameType'],
        difficulty: gameDataTyped.difficulty as Difficulty,
        pointsReward: gameDataTyped.points_reward,
        timeLimit: gameDataTyped.time_limit,
        description: gameDataTyped.description,
        arabicDescription: gameDataTyped.arabic_description,
        thumbnailUrl: gameDataTyped.thumbnail_url ?? undefined,
        questions,
        playCount: 0,
        isActive: gameDataTyped.is_active,
        createdAt: gameDataTyped.created_at,
      };

      return game;
    } catch (error) {
      console.error('Error fetching game:', error);
      return null;
    }
  },

  // Start a new game
  startGame: (game: Game) => {
    set({
      currentGame: game,
      gameProgress: createInitialProgress(),
    });
  },

  // Answer a question
  answerQuestion: (questionId: string, answer: string | string[]) => {
    const { currentGame, gameProgress } = get();
    if (!currentGame || !gameProgress) return;

    const question = currentGame.questions[gameProgress.currentQuestionIndex];
    if (!question) return;

    // Check if answer is correct
    const isCorrect = Array.isArray(question.correctAnswer)
      ? Array.isArray(answer) &&
        question.correctAnswer.every((a: string) => answer.includes(a))
      : answer === question.correctAnswer;

    // Calculate points
    const pointsEarned = isCorrect ? question.points : 0;

    gameProgress.answers.set(questionId, answer);
    gameProgress.score += pointsEarned;

    set({ gameProgress });
  },

  // Go to next question
  nextQuestion: () => {
    const { gameProgress, currentGame } = get();
    if (!gameProgress || !currentGame) return;

    if (gameProgress.currentQuestionIndex < currentGame.questions.length - 1) {
      gameProgress.currentQuestionIndex++;
      set({ gameProgress });
    }
  },

  // Go to previous question
  previousQuestion: () => {
    const { gameProgress } = get();
    if (!gameProgress) return;

    if (gameProgress.currentQuestionIndex > 0) {
      gameProgress.currentQuestionIndex--;
      set({ gameProgress });
    }
  },

  // Complete the game
  completeGame: (score: number, timeTaken: number) => {
    const { currentGame, gameProgress, currentGame: game } = get();
    if (!currentGame || !gameProgress || !game) return null;

    const session: GameSession = {
      id: `session_${Date.now()}`,
      userId: '', // Will be set when saved to DB
      gameId: game.id,
      score,
      maxScore: game.questions.reduce((sum: number, q: Question) => sum + q.points, 0),
      timeTaken,
      correctAnswers: Array.from(gameProgress.answers.values()).filter((_, i: number) => {
        const question = game.questions[i];
        const answer = gameProgress.answers.get(question.id);
        return Array.isArray(question.correctAnswer)
          ? Array.isArray(answer) &&
              question.correctAnswer.every((a: string) => answer.includes(a))
          : answer === question.correctAnswer;
      }).length,
      totalQuestions: game.questions.length,
      completedAt: new Date().toISOString(),
    };

    set({
      currentGame: null,
      gameProgress: null,
    });

    return session;
  },

  // Reset current game
  resetGame: () => {
    const { currentGame } = get();
    if (!currentGame) return;

    set({
      gameProgress: createInitialProgress(),
    });
  },

  // Pause game
  pauseGame: () => {
    const { gameProgress } = get();
    if (!gameProgress) return;

    gameProgress.isPaused = true;
    set({ gameProgress });
  },

  // Resume game
  resumeGame: () => {
    const { gameProgress } = get();
    if (!gameProgress) return;

    gameProgress.isPaused = false;
    set({ gameProgress });
  },

  // Update timer
  updateTimer: (timeElapsed: number) => {
    const { gameProgress } = get();
    if (!gameProgress) return;

    gameProgress.timeElapsed = timeElapsed;
    set({ gameProgress });
  },

  // Game history
  recentSessions: [],

  addSession: (session: GameSession) => {
    set((state) => ({
      recentSessions: [session, ...state.recentSessions].slice(0, 10),
    }));
  },

  // Favorites
  favoriteGameIds: [],

  toggleFavorite: (gameId: string) => {
    set((state) => ({
      favoriteGameIds: state.favoriteGameIds.includes(gameId)
        ? state.favoriteGameIds.filter((id) => id !== gameId)
        : [...state.favoriteGameIds, gameId],
    }));
  },
}));

export default useGameStore;
