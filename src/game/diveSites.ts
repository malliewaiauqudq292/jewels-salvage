import { OXYGEN_MAX } from '../constants/config';

export type DiveSite = {
  index: number;
  name: string;
  depthLabel: string;
  artifact: string;
  moonstones: number;
  fragments: number;
  airPockets: number;
  shafts: number;
  oxygen: number;
};

/**
 * The grid stays 6x6 at every site so the board geometry never moves;
 * difficulty comes from fewer moonstones, fewer air pockets, more collapsed
 * shafts and less starting oxygen.
 */
export const DIVE_SITES: DiveSite[] = [
  {
    index: 0,
    name: 'SHALLOW COLONNADE',
    depthLabel: 'SITE 1',
    artifact: 'TIDAL CROWN',
    moonstones: 8,
    fragments: 4,
    airPockets: 3,
    shafts: 3,
    oxygen: OXYGEN_MAX,
  },
  {
    index: 1,
    name: 'SUNKEN ATRIUM',
    depthLabel: 'SITE 2',
    artifact: 'CORAL SIGIL',
    moonstones: 7,
    fragments: 4,
    airPockets: 2,
    shafts: 5,
    oxygen: 96,
  },
  {
    index: 2,
    name: 'ABYSSAL VAULT',
    depthLabel: 'SITE 3',
    artifact: 'MOON COMPASS',
    moonstones: 6,
    fragments: 4,
    airPockets: 2,
    shafts: 6,
    oxygen: 92,
  },
];

export function getSite(index: number): DiveSite {
  const i = Math.min(Math.max(index, 0), DIVE_SITES.length - 1);
  return DIVE_SITES[i];
}

export const LAST_SITE_INDEX = DIVE_SITES.length - 1;
