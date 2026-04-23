/**
 * @file useGameTimer hook
 * @description Game timer with pause/resume and visibility handling
 * @module useGameTimer
 */

import { useEffect, useCallback, useRef } from 'react';
import { useGameSessionStore } from '@store/gameSessionStore';

interface UseGameTimerReturn {
  timeRemaining: number;
  isPaused: boolean;
  isTimeLow: boolean;
  pause: () => void;
  resume: () => void;
}

/**
 * Hook for managing game timer
 * Handles countdown, pause/resume, and tab visibility
 */
export function useGameTimer(): UseGameTimerReturn {
  const {
    timeRemaining,
    isPaused,
    isComplete,
    tick,
    pauseSession,
    resumeSession,
  } = useGameSessionStore();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pause = useCallback(() => {
    pauseSession();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [pauseSession]);

  const resume = useCallback(() => {
    resumeSession();
  }, [resumeSession]);

  // Timer countdown
  useEffect(() => {
    if (isPaused || isComplete) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      tick();
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPaused, isComplete, tick]);

  // Handle tab visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pause();
      } else {
        resume();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pause, resume]);

  // Handle beforeunload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isPaused && !isComplete) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isPaused, isComplete]);

  const isTimeLow = timeRemaining <= 10 && timeRemaining > 0;

  return {
    timeRemaining,
    isPaused,
    isTimeLow,
    pause,
    resume,
  };
}
