import {
  AIR_POCKET,
  BOARD_COLS,
  BOARD_ROWS,
  FRAGMENTS_PER_ARTIFACT,
  SCAN_BASE,
  SCAN_PER_STEP,
  SHAFT_PENALTY,
} from '../constants/config';
import { DiveSite } from './diveSites';
import {
  CellContent,
  RuinLayout,
  chebyshev,
  colOf,
  generateLayout,
  rowOf,
} from './ruinGenerator';
import {
  artifactPoints,
  fragmentPoints,
  moonstonePoints,
  scanEfficiency,
} from './scoring';

export type DiveStatus = 'playing' | 'assembling' | 'restored' | 'depleted' | 'surfaced';

export type ScanEvent =
  | 'none'
  | 'moonstone'
  | 'fragment'
  | 'air'
  | 'shaft'
  | 'silt'
  | 'assembled';

export type DiveState = {
  siteIndex: number;
  siteName: string;
  siteLabel: string;
  artifact: string;
  layout: RuinLayout;
  revealed: boolean[];
  /** adjacency reading per revealed cell, -1 while sealed */
  sonar: number[];
  diver: number;
  trail: number[];
  oxygen: number;
  oxygenMax: number;
  moonstones: number;
  fragments: number;
  carriedFragments: number;
  score: number;
  streak: number;
  scans: number;
  valuableFinds: number;
  assistOn: boolean;
  status: DiveStatus;
  lastEvent: ScanEvent;
  lastCell: number;
  lastCost: number;
};

export function scanCost(from: number, to: number): number {
  return SCAN_BASE + SCAN_PER_STEP * chebyshev(from, to);
}

/** Charged objects (moonstones + fragments) among a cell's 8 neighbours. */
export function sonarCount(contents: CellContent[], index: number): number {
  const c = colOf(index);
  const r = rowOf(index);
  let n = 0;
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) {
        continue;
      }
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= BOARD_COLS || nr < 0 || nr >= BOARD_ROWS) {
        continue;
      }
      const at = nr * BOARD_COLS + nc;
      if (contents[at] === 'moonstone' || contents[at] === 'fragment') {
        n += 1;
      }
    }
  }
  return n;
}

export function createDive(
  site: DiveSite,
  attempt: number,
  carriedFragments: number,
  assistOn: boolean,
): DiveState {
  const layout = generateLayout(site, attempt);
  const revealed = new Array(layout.contents.length).fill(false);
  const sonar = new Array(layout.contents.length).fill(-1);
  revealed[layout.entry] = true;
  sonar[layout.entry] = sonarCount(layout.contents, layout.entry);
  const carried = Math.min(carriedFragments, FRAGMENTS_PER_ARTIFACT);

  return {
    siteIndex: site.index,
    siteName: site.name,
    siteLabel: site.depthLabel,
    artifact: site.artifact,
    layout,
    revealed,
    sonar,
    diver: layout.entry,
    trail: [layout.entry],
    oxygen: site.oxygen,
    oxygenMax: site.oxygen,
    moonstones: 0,
    fragments: carried,
    carriedFragments: carried,
    score: 0,
    streak: 0,
    scans: 0,
    valuableFinds: 0,
    assistOn,
    status: 'playing',
    lastEvent: 'none',
    lastCell: layout.entry,
    lastCost: 0,
  };
}

export function canScan(state: DiveState, index: number): boolean {
  if (state.status !== 'playing') {
    return false;
  }
  if (index < 0 || index >= state.layout.contents.length) {
    return false;
  }
  if (state.revealed[index]) {
    return false;
  }
  return scanCost(state.diver, index) <= state.oxygen;
}

/** One scan: pay the air, move the diver, reveal the cell, apply its content. */
export function applyScan(state: DiveState, index: number): DiveState {
  if (!canScan(state, index)) {
    return state;
  }

  const cost = scanCost(state.diver, index);
  const contents = state.layout.contents;
  const content = contents[index];

  const revealed = state.revealed.slice();
  const sonar = state.sonar.slice();
  revealed[index] = true;
  sonar[index] = sonarCount(contents, index);

  let oxygen = state.oxygen - cost;
  let diver = index;
  let streak = state.streak;
  let moonstones = state.moonstones;
  let fragments = state.fragments;
  let score = state.score;
  let valuableFinds = state.valuableFinds;
  let event: ScanEvent = 'silt';

  if (content === 'moonstone') {
    streak += 1;
    moonstones += 1;
    valuableFinds += 1;
    score += moonstonePoints(streak, state.assistOn);
    event = 'moonstone';
  } else if (content === 'fragment') {
    streak += 1;
    valuableFinds += 1;
    fragments = Math.min(FRAGMENTS_PER_ARTIFACT, fragments + 1);
    score += fragmentPoints();
    event = 'fragment';
  } else if (content === 'air') {
    oxygen = Math.min(state.oxygenMax, oxygen + AIR_POCKET);
    event = 'air';
  } else if (content === 'shaft') {
    oxygen -= SHAFT_PENALTY;
    diver = state.layout.entry; // the route has to be rebuilt — a real cost
    streak = 0;
    event = 'shaft';
  } else {
    streak = 0;
    event = 'silt';
  }

  const trail = state.trail.concat(diver).slice(-4);
  const status: DiveStatus = oxygen <= 0 ? 'depleted' : 'playing';

  return {
    ...state,
    revealed,
    sonar,
    diver,
    trail,
    oxygen: Math.max(0, oxygen),
    moonstones,
    fragments,
    score,
    streak,
    scans: state.scans + 1,
    valuableFinds,
    status,
    lastEvent: event,
    lastCell: index,
    lastCost: cost,
  };
}

export function canAssemble(state: DiveState): boolean {
  return state.status === 'playing' && state.fragments >= FRAGMENTS_PER_ARTIFACT;
}

/** Assembly is always an explicit player action, never automatic. */
export function assembleArtifact(state: DiveState): DiveState {
  if (!canAssemble(state)) {
    return state;
  }
  return {
    ...state,
    score: state.score + artifactPoints(state.oxygen),
    status: 'restored',
    lastEvent: 'assembled',
  };
}

export function surfaceDive(state: DiveState): DiveState {
  if (state.status !== 'playing') {
    return state;
  }
  return { ...state, status: 'surfaced' };
}

export type DiveOutcome = 'restored' | 'depleted' | 'surfaced';

export type DiveSummary = {
  outcome: DiveOutcome;
  siteIndex: number;
  siteName: string;
  siteLabel: string;
  artifact: string;
  score: number;
  moonstones: number;
  fragments: number;
  oxygenLeft: number;
  scans: number;
  efficiency: number;
};

export function summarise(state: DiveState): DiveSummary {
  const outcome: DiveOutcome =
    state.status === 'restored'
      ? 'restored'
      : state.status === 'depleted'
      ? 'depleted'
      : 'surfaced';
  return {
    outcome,
    siteIndex: state.siteIndex,
    siteName: state.siteName,
    siteLabel: state.siteLabel,
    artifact: state.artifact,
    score: state.score,
    moonstones: state.moonstones,
    fragments: state.fragments,
    oxygenLeft: Math.max(0, Math.round(state.oxygen)),
    scans: state.scans,
    efficiency: scanEfficiency(state.valuableFinds, state.scans),
  };
}
