/**
 * @file Game Service
 * @description Supabase service for game data
 * @module gameService
 */

import { supabase } from './supabase';
import type { Game, GameSession, Subject, Difficulty, GameType, Question } from '../types';

export interface GameFilters {
  subject?: Subject;
  stage?: string;
  grade?: number;
  difficulty?: Difficulty;
  gameType?: GameType;
  status?: 'all' | 'completed' | 'new';
}

export interface GameWithProgress extends Game {
  userBestScore?: number;
  userCompleted?: boolean;
  userAttempts?: number;
}

/**
 * Fetch games with filters
 */
export async function fetchGames(
  filters: GameFilters = {}
): Promise<{ games: GameWithProgress[]; error: string | null }> {
  try {
    let query = supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: false });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any

    if (filters.subject) {
      query = query.eq('subject', filters.subject);
    }

    if (filters.stage) {
      query = query.eq('stage', filters.stage);
    }

    if (filters.grade) {
      query = query.eq('grade', filters.grade);
    }

    if (filters.difficulty) {
      query = query.eq('difficulty', filters.difficulty);
    }

    if (filters.gameType) {
      query = query.eq('game_type', filters.gameType);
    }

    const { data, error } = await query;

    if (error) throw error;

    // TODO: Fetch user progress for these games
    const games: GameWithProgress[] = ((data || []) as Record<string, unknown>[]).map((g) => ({
      id: g.id as string,
      title: g.title as string,
      arabicTitle: g.arabic_title as string,
      subject: g.subject as Subject,
      stage: g.stage as 'primary' | 'preparatory' | 'secondary',
      grade: g.grade as number,
      gameType: g.game_type as GameType,
      difficulty: g.difficulty as Difficulty,
      pointsReward: g.points_reward as number,
      timeLimit: g.time_limit as number,
      description: g.description as string,
      arabicDescription: g.arabic_description as string,
      questions: (g.questions || []) as Question[],
      thumbnailUrl: g.thumbnail_url as string | undefined,
      playCount: (g.play_count || 0) as number,
      averageScore: g.average_score as number | undefined,
      isActive: g.is_active as boolean,
      createdAt: g.created_at as string,
    }));

    return { games, error: null };
  } catch (err) {
    return { games: [], error: (err as Error).message };
  }
}

/**
 * Fetch a single game by ID
 */
export async function fetchGameById(
  gameId: string
): Promise<{ game: Game | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .eq('id', gameId)
      .single();

    if (error) throw error;

    if (!data) {
      return { game: null, error: 'Game not found' };
    }

    const g = data as Record<string, unknown>;
    const game: Game = {
      id: g.id as string,
      title: g.title as string,
      arabicTitle: g.arabic_title as string,
      subject: g.subject as Subject,
      stage: g.stage as 'primary' | 'preparatory' | 'secondary',
      grade: g.grade as number,
      gameType: g.game_type as GameType,
      difficulty: g.difficulty as Difficulty,
      pointsReward: g.points_reward as number,
      timeLimit: g.time_limit as number,
      description: g.description as string,
      arabicDescription: g.arabic_description as string,
      questions: ((g.questions as Question[]) || []),
      thumbnailUrl: g.thumbnail_url as string | undefined,
      playCount: (g.play_count as number) || 0,
      averageScore: g.average_score as number | undefined,
      isActive: g.is_active as boolean,
      createdAt: g.created_at as string,
    };

    return { game, error: null };
  } catch (err) {
    return { game: null, error: (err as Error).message };
  }
}

/**
 * Save game session results
 */
export async function saveGameSession(
  session: Omit<GameSession, 'id' | 'completedAt'>
): Promise<{ success: boolean; error: string | null }> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('game_sessions') as any).insert({
      user_id: session.userId,
      game_id: session.gameId,
      score: session.score,
      max_score: session.maxScore,
      time_taken: session.timeTaken,
      correct_answers: session.correctAnswers,
      total_questions: session.totalQuestions,
      completed_at: new Date().toISOString(),
    });

    if (error) throw error;

    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Fetch user game sessions
 */
export async function fetchUserGameSessions(
  userId: string
): Promise<{ sessions: GameSession[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('game_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false });

    if (error) throw error;

    const sessions: GameSession[] = ((data || []) as Record<string, unknown>[]).map((s) => ({
      id: s.id as string,
      userId: s.user_id as string,
      gameId: s.game_id as string,
      score: s.score as number,
      maxScore: s.max_score as number,
      timeTaken: s.time_taken as number,
      correctAnswers: s.correct_answers as number,
      totalQuestions: s.total_questions as number,
      completedAt: s.completed_at as string,
    }));

    return { sessions, error: null };
  } catch (err) {
    return { sessions: [], error: (err as Error).message };
  }
}

/**
 * Fetch leaderboard
 */
export async function fetchLeaderboard(
  options: {
    scope?: 'grade' | 'stage' | 'all';
    grade?: number;
    stage?: string;
    subject?: Subject;
    timePeriod?: 'week' | 'month' | 'all';
    limit?: number;
  } = {}
): Promise<{
  leaderboard: Array<{
    rank: number;
    userId: string;
    name: string;
    grade: number;
    avatar?: string;
    totalPoints: number;
    gamesPlayed: number;
    change?: number;
  }>;
  error: string | null;
}> {
  try {
    // Build time period filter
    let dateFilter = '';
    if (options.timePeriod === 'week') {
      dateFilter = `AND completed_at.gte=${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()}`;
    } else if (options.timePeriod === 'month') {
      dateFilter = `AND completed_at.gte=${new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()}`;
    }

    // Build base query with joins
    let query = supabase
      .from('profiles')
      .select(`
        id,
        arabic_name,
        grade,
        avatar_url,
        points,
        user_game_sessions!inner(
          score,
          completed_at
        )
      `);

    // Apply scope filters
    if (options.scope === 'grade' && options.grade) {
      query = query.eq('grade', options.grade);
    } else if (options.scope === 'stage' && options.stage) {
      query = query.eq('stage', options.stage);
    }

    // Apply subject filter via game_sessions join
    if (options.subject) {
      query = query.eq('user_game_sessions.game.subject', options.subject);
    }

    // Apply time period filter
    if (options.timePeriod && options.timePeriod !== 'all' && dateFilter) {
      query = query.filter('completed_at', 'gte', new Date(Date.now() - (options.timePeriod === 'week' ? 7 : 30) * 24 * 60 * 60 * 1000).toISOString());
    }

    // Order by total points and limit
    query = query.order('points', { ascending: false }).limit(options.limit || 100);

    const { data, error } = await query;

    if (error) throw error;

    // Aggregate user stats from sessions
    const aggregated = new Map<string, {
      userId: string;
      name: string;
      grade: number;
      avatar?: string;
      totalPoints: number;
      gamesPlayed: number;
    }>();

    for (const profile of (data || [])) {
      const p = profile as unknown as {
        id: string;
        arabic_name: string;
        grade: number;
        avatar_url: string | null;
        points: number;
      };

      const userId = p.id;
      const existing = aggregated.get(userId);

      if (!existing) {
        aggregated.set(userId, {
          userId,
          name: p.arabic_name,
          grade: p.grade,
          avatar: p.avatar_url ?? undefined,
          totalPoints: p.points,
          gamesPlayed: 1,
        });
      } else {
        existing.gamesPlayed += 1;
      }
    }

    // Convert to array and add rank
    const leaderboard = Array.from(aggregated.values())
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
        change: undefined, // Would need historical data to calculate
      }));

    return { leaderboard, error: null };
  } catch (err) {
    return { leaderboard: [], error: (err as Error).message };
  }
}
