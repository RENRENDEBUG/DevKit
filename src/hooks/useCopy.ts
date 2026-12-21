import { useCallback, useEffect, useRef, useState } from 'react';
import { copyText } from '@/lib/clipboard';

export type CopyStatus = 'idle' | 'copied' | 'error';

/**
 * Copy text to the clipboard and expose temporary success/error feedback.
 * The timer is always cleaned up so rapid clicks do not leak or flicker state.
 */
export function useCopy(resetMs = 1600) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      try {
        await copyText(text);
        setStatus('copied');
        timer.current = window.setTimeout(() => setStatus('idle'), resetMs);
        return true;
      } catch {
        setStatus('error');
        timer.current = window.setTimeout(() => setStatus('idle'), resetMs);
        return false;
      }
    },
    [resetMs],
  );

  return { status, copy };
}
