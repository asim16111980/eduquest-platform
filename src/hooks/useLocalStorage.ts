/**
 * @file Local storage hook
 * @description Custom hook for persistent localStorage with type safety
 * @module useLocalStorage
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * Local storage hook return type
 */
interface UseLocalStorageReturn<T> {
  // State
  value: T | null;

  // Actions
  setValue: (newValue: T | null) => void;
  removeValue: () => void;

  // State flags
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook for localStorage with type safety and SSR support
 *
 * @template T - Type of the stored value
 * @param key - localStorage key
 * @param initialValue - Optional initial value if key doesn't exist
 * @returns State and actions for managing localStorage value
 *
 * @example
 * ```tsx
 * // Store a string
 * const [theme, setTheme] = useLocalStorage<string>('theme', 'light');
 *
 * // Store an object
 * const [preferences, setPreferences] = useLocalStorage<UserPreferences>('prefs');
 *
 * // Remove stored value
 * const { removeValue } = useLocalStorage('temp');
 * removeValue();
 * ```
 */
export function useLocalStorage<T>(
  key: string,
  initialValue?: T
): UseLocalStorageReturn<T> {
  // State for the stored value
  const [value, setValueState] = useState<T | null>(() => {
    // Initialize from localStorage on first render
    if (typeof window === 'undefined') {
      return initialValue ?? null;
    }

    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return initialValue ?? null;
      }
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue ?? null;
    }
  });

  // Loading state (for SSR hydration)
  const [isLoading, setIsLoading] = useState(true);

  // Error state
  const [error, setError] = useState<string | null>(null);

  /**
   * Mark as loaded after hydration
   */
  useEffect(() => {
    setIsLoading(false);
  }, []);

  /**
   * Set value and persist to localStorage
   */
  const setValue = useCallback(
    (newValue: T | null) => {
      try {
        setValueState(newValue);

        if (typeof window !== 'undefined') {
          if (newValue === null) {
            window.localStorage.removeItem(key);
          } else {
            window.localStorage.setItem(key, JSON.stringify(newValue));
          }
        }
        setError(null);
      } catch (err) {
        console.error(`Error setting localStorage key "${key}":`, err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    },
    [key]
  );

  /**
   * Remove value from localStorage
   */
  const removeValue = useCallback(() => {
    try {
      setValueState(null);

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
      setError(null);
    } catch (err) {
      console.error(`Error removing localStorage key "${key}":`, err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [key]);

  /**
   * Listen for storage changes from other tabs
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setValueState(JSON.parse(e.newValue) as T);
        } catch (err) {
          console.error('Error parsing storage event:', err);
        }
      } else if (e.key === key && e.newValue === null) {
        setValueState(initialValue ?? null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue]);

  return {
    value,
    setValue,
    removeValue,
    isLoading,
    error,
  };
}

/**
 * Hook for boolean values in localStorage
 */
export function useLocalStorageBoolean(
  key: string,
  initialValue = false
): [boolean, (value: boolean) => void] {
  const { value, setValue } = useLocalStorage<boolean>(key, initialValue);

  const setBooleanValue = useCallback(
    (newValue: boolean) => {
      setValue(newValue);
    },
    [setValue]
  );

  return [value ?? initialValue, setBooleanValue];
}

/**
 * Hook for string values in localStorage
 */
export function useLocalStorageString(
  key: string,
  initialValue = ''
): [string, (value: string) => void] {
  const { value, setValue } = useLocalStorage<string>(key, initialValue);

  const setStringValue = useCallback(
    (newValue: string) => {
      setValue(newValue);
    },
    [setValue]
  );

  return [value ?? initialValue, setStringValue];
}

/**
 * Hook for number values in localStorage
 */
export function useLocalStorageNumber(
  key: string,
  initialValue = 0
): [number, (value: number) => void] {
  const { value, setValue } = useLocalStorage<number>(key, initialValue);

  const setNumberValue = useCallback(
    (newValue: number) => {
      setValue(newValue);
    },
    [setValue]
  );

  return [value ?? initialValue, setNumberValue];
}

export default useLocalStorage;
