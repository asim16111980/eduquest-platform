/**
 * @file Games List Store
 * @description Store for games list page with filters
 * @module gamesListStore
 */

import { create } from 'zustand';
import type { Subject, Difficulty, GameType } from '../types';
import type { GameWithProgress } from '@lib/gameService';

interface GamesListFilters {
  subject: Subject | null;
  grade: number | null;
  difficulty: Difficulty | null;
  gameType: GameType | null;
  status: 'all' | 'completed' | 'new';
}

interface GamesListState {
  games: GameWithProgress[];
  filteredGames: GameWithProgress[];
  filters: GamesListFilters;
  isLoading: boolean;
  error: string | null;
}

interface GamesListStore extends GamesListState {
  // Actions
  setGames: (games: GameWithProgress[]) => void;
  setFilters: (filters: Partial<GamesListFilters>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  applyFilters: () => void;
  resetFilters: () => void;
}

const initialFilters: GamesListFilters = {
  subject: null,
  grade: null,
  difficulty: null,
  gameType: null,
  status: 'all',
};

const initialState: GamesListState = {
  games: [],
  filteredGames: [],
  filters: initialFilters,
  isLoading: false,
  error: null,
};

export const useGamesListStore = create<GamesListStore>()((set, get) => ({
  ...initialState,

  setGames: (games) => {
    set({ games });
    get().applyFilters();
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
    get().applyFilters();
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  applyFilters: () => {
    const { games, filters } = get();
    let filtered = [...games];

    if (filters.subject) {
      filtered = filtered.filter((g) => g.subject === filters.subject);
    }

    if (filters.grade) {
      filtered = filtered.filter((g) => g.grade === filters.grade);
    }

    if (filters.difficulty) {
      filtered = filtered.filter((g) => g.difficulty === filters.difficulty);
    }

    if (filters.gameType) {
      filtered = filtered.filter((g) => g.gameType === filters.gameType);
    }

    if (filters.status === 'completed') {
      filtered = filtered.filter((g) => g.userCompleted);
    } else if (filters.status === 'new') {
      filtered = filtered.filter((g) => !g.userCompleted);
    }

    set({ filteredGames: filtered });
  },

  resetFilters: () => {
    set({ filters: initialFilters });
    get().applyFilters();
  },
}));
