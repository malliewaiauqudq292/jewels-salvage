import {
  BOARD_COLS,
  BOARD_ROWS,
  ENTRY_INDEX,
  GEN_MAX_ATTEMPTS,
  SCAN_BASE,
  SCAN_PER_STEP,
  SOLVABLE_TOUR_MAX,
} from '../constants/config';
import { DiveSite } from './diveSites';
import { makeSeed, mulberry32, shuffle } from './rng';

export type CellContent = 'silt' | 'moonstone' | 'fragment' | 'air' | 'shaft';

export type RuinLayout = {
  cols: number;
  rows: number;
  entry: number;
  contents: CellContent[];
  seed: number;
  regenerations: number;
  fallback: boolean;
};

export const CELL_COUNT = BOARD_COLS * BOARD_ROWS;

export function colOf(index: number): number {
  return index % BOARD_COLS;
}

export function rowOf(index: number): number {
  return Math.floor(index / BOARD_COLS);
}

export function chebyshev(a: number, b: number): number {
  return Math.max(
    Math.abs(colOf(a) - colOf(b)),
    Math.abs(rowOf(a) - rowOf(b)),
  );
}

function stepCost(from: number, to: number): number {
  return SCAN_BASE + SCAN_PER_STEP * chebyshev(from, to);
}

/**
 * Greedy nearest-neighbour tour from the entry cell through every fragment.
 * A layout is only shown to the player when the artifact is recoverable on a
 * single tank with perfect knowledge (game-common 6.3).
 */
export function fragmentTourCost(contents: CellContent[], entry: number): number {
  const remaining: number[] = [];
  for (let i = 0; i < contents.length; i += 1) {
    if (contents[i] === 'fragment') {
      remaining.push(i);
    }
  }
  let current = entry;
  let total = 0;
  while (remaining.length > 0) {
    let bestAt = 0;
    let bestCost = Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const cost = stepCost(current, remaining[i]);
      if (cost < bestCost) {
        bestCost = cost;
        bestAt = i;
      }
    }
    total += bestCost;
    current = remaining[bestAt];
    remaining.splice(bestAt, 1);
  }
  return total;
}

export function isSolvable(contents: CellContent[], entry: number): boolean {
  if (contents[entry] !== 'silt') {
    return false;
  }
  const fragments = contents.filter(c => c === 'fragment').length;
  if (fragments === 0) {
    return false;
  }
  return fragmentTourCost(contents, entry) <= SOLVABLE_TOUR_MAX;
}

/**
 * Guaranteed-playable layout used only when 20 seeded attempts all failed the
 * solvability check. It is a safety net, never the game itself.
 */
export const FALLBACK_LAYOUT: CellContent[] = (() => {
  const cells: CellContent[] = new Array(CELL_COUNT).fill('silt');
  [8, 14, 20, 26].forEach(i => {
    cells[i] = 'fragment';
  });
  [9, 15, 19, 21, 25, 27, 31, 33].forEach(i => {
    cells[i] = 'moonstone';
  });
  [16, 22, 28].forEach(i => {
    cells[i] = 'air';
  });
  [0, 5, 35].forEach(i => {
    cells[i] = 'shaft';
  });
  cells[ENTRY_INDEX] = 'silt';
  return cells;
})();

function place(site: DiveSite, seed: number): CellContent[] {
  const rng = mulberry32(seed);
  const open: number[] = [];
  for (let i = 0; i < CELL_COUNT; i += 1) {
    if (i !== ENTRY_INDEX) {
      open.push(i);
    }
  }
  const bag = shuffle(open, rng);
  const contents: CellContent[] = new Array(CELL_COUNT).fill('silt');

  let cursor = 0;
  const put = (count: number, what: CellContent) => {
    for (let i = 0; i < count && cursor < bag.length; i += 1, cursor += 1) {
      contents[bag[cursor]] = what;
    }
  };

  put(site.fragments, 'fragment');
  put(site.moonstones, 'moonstone');
  put(site.airPockets, 'air');
  put(site.shafts, 'shaft');

  return contents;
}

/**
 * Seeded placement: quantities come from the site config, PLACEMENT comes from
 * the generator, so two consecutive dives differ visibly (game-common 6.1).
 */
export function generateLayout(site: DiveSite, attempt: number): RuinLayout {
  for (let tries = 0; tries < GEN_MAX_ATTEMPTS; tries += 1) {
    const seed = makeSeed(site.index, attempt * GEN_MAX_ATTEMPTS + tries);
    const contents = place(site, seed);
    if (isSolvable(contents, ENTRY_INDEX)) {
      return {
        cols: BOARD_COLS,
        rows: BOARD_ROWS,
        entry: ENTRY_INDEX,
        contents,
        seed,
        regenerations: tries,
        fallback: false,
      };
    }
  }
  return {
    cols: BOARD_COLS,
    rows: BOARD_ROWS,
    entry: ENTRY_INDEX,
    contents: FALLBACK_LAYOUT.slice(),
    seed: makeSeed(site.index, attempt),
    regenerations: GEN_MAX_ATTEMPTS,
    fallback: true,
  };
}
