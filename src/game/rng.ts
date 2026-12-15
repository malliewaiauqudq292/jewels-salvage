/**
 * One seed per attempt, deterministic and reproducible (game-common 6.2).
 * Never Math.random(): a bug has to be replayable from its seed alone.
 */
export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeSeed(siteIndex: number, attempt: number): number {
  const seed = ((siteIndex + 1) * 7919) ^ ((attempt + 1) * 104729);
  return (seed >>> 0) || 1;
}

/** Fisher-Yates driven by the seeded generator — never the global RNG. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
