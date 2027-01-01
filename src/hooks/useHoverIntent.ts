import { useCallback, useEffect, useRef } from 'react';

/**
 * Lightweight hover-intent hook to avoid accidental mouse-sweep flickering.
 * Triggers `onIntent` after the pointer lingers for `delayMs` (default 75ms).
 */
export function useHoverIntent(delayMs = 75) {
  const timerRef = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(
    (cb: () => void) => {
      cancel();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        cb();
      }, delayMs);
    },
    [cancel, delayMs]
  );

  useEffect(() => {
    return () => cancel();
  }, [cancel]);

  return { schedule, cancel };
}
