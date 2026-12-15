import { FRAGMENTS_PER_ARTIFACT } from '../constants/config';
import { DIVE_SITES, LAST_SITE_INDEX } from './diveSites';
import { DiveSummary } from './scanEngine';

/**
 * Session progress store. Local only — no network, no analytics.
 *
 * Stated assumption: device-level persistence would need
 * @react-native-async-storage/async-storage, an autolinked native module that
 * is not on this project's closed dependency list. Progress therefore survives
 * every screen transition and every replay inside a session, but not a process
 * kill. Adding the dependency is the prerequisite for disk persistence.
 */
export type Progress = {
  moonstones: number;
  bestScore: number;
  unlockedSite: number;
  currentSite: number;
  assistOn: boolean;
  /** fragments already recovered at each site — they carry over between dives */
  fragmentsBySite: number[];
  artifactsRestored: string[];
  attempts: number;
  divesCompleted: number;
};

function initial(): Progress {
  return {
    moonstones: 0,
    bestScore: 0,
    unlockedSite: 0,
    currentSite: 0,
    assistOn: true,
    fragmentsBySite: DIVE_SITES.map(() => 0),
    artifactsRestored: [],
    attempts: 0,
    divesCompleted: 0,
  };
}

let snapshot: Progress = initial();
const listeners = new Set<() => void>();

function emit(next: Progress): void {
  snapshot = next;
  listeners.forEach(fn => fn());
}

export function getProgress(): Progress {
  return snapshot;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetProgress(): void {
  emit(initial());
}

export function setAssist(on: boolean): void {
  if (snapshot.assistOn === on) {
    return;
  }
  emit({ ...snapshot, assistOn: on });
}

export function selectSite(index: number): void {
  const target = Math.min(Math.max(index, 0), snapshot.unlockedSite);
  if (target === snapshot.currentSite) {
    return;
  }
  emit({ ...snapshot, currentSite: target });
}

/** Called when a dive starts — bumps the attempt counter that seeds the layout. */
export function beginAttempt(): number {
  const attempts = snapshot.attempts + 1;
  emit({ ...snapshot, attempts });
  return attempts;
}

export function carriedFragments(siteIndex: number): number {
  return snapshot.fragmentsBySite[siteIndex] ?? 0;
}

/**
 * Commit a finished dive. Fragments persist per site, so a failed dive is
 * never wasted and the player can never be stuck.
 */
export function commitDive(summary: DiveSummary): Progress {
  const fragmentsBySite = snapshot.fragmentsBySite.slice();
  const site = summary.siteIndex;
  const restored = summary.outcome === 'restored';

  fragmentsBySite[site] = restored
    ? 0
    : Math.max(fragmentsBySite[site] ?? 0, Math.min(summary.fragments, FRAGMENTS_PER_ARTIFACT));

  const unlockedSite = restored
    ? Math.min(LAST_SITE_INDEX, Math.max(snapshot.unlockedSite, site + 1))
    : snapshot.unlockedSite;

  const artifactsRestored =
    restored && !snapshot.artifactsRestored.includes(summary.artifact)
      ? snapshot.artifactsRestored.concat(summary.artifact)
      : snapshot.artifactsRestored;

  const next: Progress = {
    ...snapshot,
    moonstones: snapshot.moonstones + summary.moonstones,
    bestScore: Math.max(snapshot.bestScore, summary.score),
    unlockedSite,
    currentSite: restored ? unlockedSite : snapshot.currentSite,
    fragmentsBySite,
    artifactsRestored,
    divesCompleted: snapshot.divesCompleted + 1,
  };
  emit(next);
  return next;
}
