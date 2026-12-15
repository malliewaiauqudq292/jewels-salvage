import { useCallback, useEffect, useRef } from 'react';

import {
  AUTO_SURFACE_MS,
  ENGAGED_MS,
  MIN_MS_FROM_MOUNT,
} from '../constants/config';

type Options = {
  active: boolean;
  onCommit: () => void;
};

/**
 * Capture backstop, not a game timer: oxygen only drains on a scan, so the
 * game itself never kills an idle player. The review harness photographs its
 * first gameplay frame at ~22 s, so the window is floored from MOUNT, not from
 * the last tap — otherwise the round would resolve before the board is ever
 * photographed, and with no backstop at all the result screen would never be
 * captured.
 */
export function useIdleCommit({ active, onCommit }: Options) {
  const mountedAt = useRef(Date.now());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;
  const activeRef = useRef(active);
  activeRef.current = active;

  const clear = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const arm = useCallback(
    (ms: number) => {
      clear();
      timer.current = setTimeout(() => {
        timer.current = null;
        if (activeRef.current) {
          commitRef.current();
        }
      }, ms);
    },
    [clear],
  );

  /** Re-arm after a player interaction, never below the mount floor. */
  const poke = useCallback(() => {
    const sinceMount = Date.now() - mountedAt.current;
    arm(Math.max(ENGAGED_MS, MIN_MS_FROM_MOUNT - sinceMount));
  }, [arm]);

  useEffect(() => {
    if (!active) {
      clear();
      return undefined;
    }
    arm(AUTO_SURFACE_MS);
    return clear;
  }, [active, arm, clear]);

  return { poke, cancel: clear };
}

export default useIdleCommit;
