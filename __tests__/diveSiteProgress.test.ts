import { DIVE_SITES } from '../src/game/diveSites';
import {
  carriedFragments,
  commitDive,
  getProgress,
  resetProgress,
} from '../src/game/progress';
import { DiveSummary } from '../src/game/scanEngine';

function summary(partial: Partial<DiveSummary> = {}): DiveSummary {
  return {
    outcome: 'surfaced',
    siteIndex: 0,
    siteName: DIVE_SITES[0].name,
    siteLabel: DIVE_SITES[0].depthLabel,
    artifact: DIVE_SITES[0].artifact,
    score: 800,
    moonstones: 4,
    fragments: 2,
    oxygenLeft: 30,
    scans: 10,
    efficiency: 60,
    ...partial,
  };
}

describe('dive site progression', () => {
  beforeEach(() => resetProgress());

  it('starts locked to the first site', () => {
    expect(getProgress().unlockedSite).toBe(0);
    expect(getProgress().currentSite).toBe(0);
  });

  it('carries fragments over when a dive is not completed', () => {
    commitDive(summary({ fragments: 3 }));

    expect(carriedFragments(0)).toBe(3);
    expect(getProgress().unlockedSite).toBe(0);
    expect(getProgress().moonstones).toBe(4);
    expect(getProgress().bestScore).toBe(800);
  });

  it('never loses fragments already banked at a site', () => {
    commitDive(summary({ fragments: 3 }));
    commitDive(summary({ fragments: 1 }));

    expect(carriedFragments(0)).toBe(3);
  });

  it('unlocks the next site and clears its crate on a restored artifact', () => {
    commitDive(summary({ fragments: 3 }));
    commitDive(summary({ outcome: 'restored', fragments: 4, score: 2600 }));

    const progress = getProgress();
    expect(progress.unlockedSite).toBe(1);
    expect(progress.currentSite).toBe(1);
    expect(carriedFragments(0)).toBe(0);
    expect(progress.artifactsRestored).toEqual([DIVE_SITES[0].artifact]);
    expect(progress.bestScore).toBe(2600);
  });

  it('never re-locks a site and stops at the last one', () => {
    commitDive(summary({ outcome: 'restored', fragments: 4 }));
    commitDive(summary({ siteIndex: 1, outcome: 'restored', fragments: 4 }));
    commitDive(summary({ siteIndex: 2, outcome: 'restored', fragments: 4 }));
    commitDive(summary({ siteIndex: 2, outcome: 'depleted', fragments: 0 }));

    expect(getProgress().unlockedSite).toBe(DIVE_SITES.length - 1);
  });
});
