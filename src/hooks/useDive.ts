import { useCallback, useEffect, useRef, useState } from 'react';

import { ASSEMBLE_MS, RESULT_DELAY_MS, SCAN_ANIM_MS } from '../constants/config';
import { getSite } from '../game/diveSites';
import { carriedFragments, commitDive, getProgress } from '../game/progress';
import {
  DiveState,
  DiveSummary,
  applyScan,
  assembleArtifact,
  canAssemble,
  canScan,
  createDive,
  summarise,
  surfaceDive,
} from '../game/scanEngine';

/**
 * The round state machine on top of the pure game modules.
 * All callbacks read live data from refs, never from state captured in a
 * closure, and every busy flag is reset in its completion callback.
 */
export function useDive(attempt: number, onFinish: (summary: DiveSummary) => void) {
  const [state, setState] = useState<DiveState>(() => {
    const progress = getProgress();
    const site = getSite(progress.currentSite);
    return createDive(
      site,
      attempt,
      carriedFragments(site.index),
      progress.assistOn,
    );
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const committedRef = useRef(false);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const track = useCallback((handle: ReturnType<typeof setTimeout>) => {
    timersRef.current.push(handle);
  }, []);

  useEffect(() => {
    const timers = timersRef;
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  const commit = useCallback(
    (next: DiveState, delay: number) => {
      if (committedRef.current) {
        return;
      }
      committedRef.current = true;
      const summary = summarise(next);
      track(
        setTimeout(() => {
          commitDive(summary);
          finishRef.current(summary);
        }, delay),
      );
    },
    [track],
  );

  const scan = useCallback(
    (index: number) => {
      if (busyRef.current) {
        return;
      }
      const current = stateRef.current;
      if (!canScan(current, index)) {
        return;
      }
      busyRef.current = true;
      setBusy(true);

      const next = applyScan(current, index);
      stateRef.current = next;
      setState(next);

      track(
        setTimeout(() => {
          busyRef.current = false;
          setBusy(false);
        }, SCAN_ANIM_MS),
      );

      if (next.status === 'depleted') {
        commit(next, RESULT_DELAY_MS);
      }
    },
    [commit, track],
  );

  const assemble = useCallback(() => {
    const current = stateRef.current;
    if (!canAssemble(current)) {
      return;
    }
    const next = assembleArtifact(current);
    stateRef.current = next;
    setState(next);
    commit(next, ASSEMBLE_MS);
  }, [commit]);

  const surface = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== 'playing') {
      return;
    }
    const next = surfaceDive(current);
    stateRef.current = next;
    setState(next);
    commit(next, 240);
  }, [commit]);

  /**
   * Leaving for the Menu mid-dive still banks what was recovered — a dive is
   * never thrown away, so the player can never be stuck without fragments.
   */
  const abandon = useCallback(() => {
    const current = stateRef.current;
    if (committedRef.current) {
      return;
    }
    committedRef.current = true;
    commitDive(summarise(surfaceDive(current)));
  }, []);

  return { state, busy, scan, assemble, surface, abandon };
}

export default useDive;
