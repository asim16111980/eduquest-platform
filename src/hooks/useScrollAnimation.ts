/**
 * @file Scroll animation hook
 * @description Custom hook for scroll-triggered animations using Intersection Observer
 * @module useScrollAnimation
 */

import { useEffect, useRef, useState, useCallback } from 'react';

export interface UseScrollAnimationOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Hook for triggering animations when elements scroll into view
 * @param options - Configuration options
 * @returns ref to attach to element and isVisible state
 */
export function useScrollAnimation<T extends HTMLElement = HTMLDivElement>(
  options: UseScrollAnimationOptions = {}
) {
  const { threshold = 0.1, rootMargin = '0px', triggerOnce = true } = options;
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
}

/**
 * Hook for staggered animations on multiple children
 * @param itemCount - Number of items to animate
 * @param options - Configuration options
 * @returns ref and array of visibility states
 */
export function useStaggeredAnimation(
  itemCount: number,
  options: UseScrollAnimationOptions & { staggerDelay?: number } = {}
) {
  const { threshold = 0.1, rootMargin = '0px', triggerOnce = true, staggerDelay = 100 } = options;
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleItems, setVisibleItems] = useState<boolean[]>(new Array(itemCount).fill(false));

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const timeoutIds: NodeJS.Timeout[] = [];

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Stagger the animations
          visibleItems.forEach((_, index) => {
            const timeoutId = setTimeout(() => {
              setVisibleItems((prev) => {
                const newState = [...prev];
                newState[index] = true;
                return newState;
              });
            }, index * staggerDelay);
            timeoutIds.push(timeoutId);
          });

          if (triggerOnce) {
            observer.unobserve(element);
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      timeoutIds.forEach(id => clearTimeout(id));
    };
  }, [threshold, rootMargin, triggerOnce, staggerDelay, itemCount]);

  return { containerRef, visibleItems };
}

/**
 * Easing function for smooth counter animation
 */
const easeOutQuart = (t: number): number => {
  return 1 - Math.pow(1 - t, 4);
};

export interface UseCountUpOptions {
  start?: number;
  end: number;
  duration?: number;
  delay?: number;
  isVisible: boolean;
}

/**
 * Hook for animating number counting up
 * @param options - Configuration options
 * @returns current count value
 */
export function useCountUp(options: UseCountUpOptions): number {
  const { start = 0, end, duration = 2000, delay = 0, isVisible } = options;
  const [count, setCount] = useState(start);
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const animate = useCallback(
    (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current - delay;

      if (elapsed < 0) {
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);
      const currentCount = Math.floor(start + (end - start) * easedProgress);

      setCount(currentCount);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    },
    [start, end, duration, delay]
  );

  useEffect(() => {
    if (!isVisible) {
      setCount(start);
      return;
    }

    startTimeRef.current = null;
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isVisible, animate, start]);

  return count;
}

export default useScrollAnimation;
