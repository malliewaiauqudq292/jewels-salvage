import { ENTRY_INDEX, SOLVABLE_TOUR_MAX } from '../src/constants/config';
import { DIVE_SITES, getSite } from '../src/game/diveSites';
import {
  CELL_COUNT,
  FALLBACK_LAYOUT,
  CellContent,
  chebyshev,
  fragmentTourCost,
  generateLayout,
  isSolvable,
} from '../src/game/ruinGenerator';

function count(contents: CellContent[], what: CellContent): number {
  return contents.filter(cell => cell === what).length;
}

describe('seeded ruin generator', () => {
  it('measures distance on the grid, not in list order', () => {
    expect(chebyshev(32, 26)).toBe(1);
    expect(chebyshev(32, 2)).toBe(5);
    expect(chebyshev(0, 35)).toBe(5);
  });

  it('places exactly the quantities the site config asks for', () => {
    DIVE_SITES.forEach(site => {
      const layout = generateLayout(site, 3);

      expect(layout.contents).toHaveLength(CELL_COUNT);
      expect(count(layout.contents, 'fragment')).toBe(site.fragments);
      expect(count(layout.contents, 'moonstone')).toBe(site.moonstones);
      expect(count(layout.contents, 'air')).toBe(site.airPockets);
      expect(count(layout.contents, 'shaft')).toBe(site.shafts);
    });
  });

  it('never buries the entry cell and always ships a recoverable artifact', () => {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const layout = generateLayout(getSite(0), attempt);

      expect(layout.contents[ENTRY_INDEX]).toBe('silt');
      expect(fragmentTourCost(layout.contents, ENTRY_INDEX)).toBeLessThanOrEqual(
        SOLVABLE_TOUR_MAX,
      );
      expect(isSolvable(layout.contents, ENTRY_INDEX)).toBe(true);
    }
  });

  it('is deterministic for a seed but different between attempts', () => {
    const a1 = generateLayout(getSite(0), 1);
    const a1again = generateLayout(getSite(0), 1);
    const a2 = generateLayout(getSite(0), 2);

    expect(a1.contents).toEqual(a1again.contents);
    expect(a1.contents).not.toEqual(a2.contents);
  });

  it('keeps a hardcoded fallback that passes the same check', () => {
    expect(FALLBACK_LAYOUT).toHaveLength(CELL_COUNT);
    expect(isSolvable(FALLBACK_LAYOUT, ENTRY_INDEX)).toBe(true);
  });
});
