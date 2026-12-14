import {useCallback, useEffect, useState} from 'react';

/** Seconds-remaining countdown for "Resend code" buttons. */
export function useCooldown(initialSeconds = 0) {
  const [left, setLeft] = useState(initialSeconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const start = useCallback((s: number) => setLeft(s), []);
  return {left, active: left > 0, start};
}
