import { useSyncExternalStore } from 'react';

import { Progress, getProgress, subscribe } from '../game/progress';

/** Single selector-friendly subscription to the session progress store. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}

export default useProgress;
