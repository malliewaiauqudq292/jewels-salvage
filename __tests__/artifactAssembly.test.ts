import { FRAGMENTS_PER_ARTIFACT } from '../src/constants/config';
import { getSite } from '../src/game/diveSites';
import { CellContent } from '../src/game/ruinGenerator';
import {
  DiveState,
  applyScan,
  assembleArtifact,
  canAssemble,
  createDive,
  summarise,
} from '../src/game/scanEngine';

function fixture(seed: Record<number, CellContent>, carried = 0): DiveState {
  const base = createDive(getSite(0), 0, carried, true);
  const contents: CellContent[] = new Array(base.layout.contents.length).fill('silt');
  Object.keys(seed).forEach(key => {
    contents[Number(key)] = seed[Number(key)];
  });
  const revealed = new Array(contents.length).fill(false);
  revealed[base.layout.entry] = true;
  return {
    ...base,
    layout: { ...base.layout, contents },
    revealed,
    sonar: new Array(contents.length).fill(-1),
    diver: base.layout.entry,
    trail: [base.layout.entry],
  };
}

describe('artifact assembly', () => {
  it('fills the tray one shard at a time and pays 250 each', () => {
    let state = fixture({ 26: 'fragment', 20: 'fragment' });
    state = applyScan(state, 26);
    expect(state.fragments).toBe(1);
    state = applyScan(state, 20);

    expect(state.fragments).toBe(2);
    expect(state.score).toBe(500);
    expect(canAssemble(state)).toBe(false);
  });

  it('stays disabled below 4 of 4', () => {
    const state = fixture({}, FRAGMENTS_PER_ARTIFACT - 1);

    expect(canAssemble(state)).toBe(false);
    expect(assembleArtifact(state)).toBe(state);
  });

  it('awards 1500 plus the air left and ends the dive as restored', () => {
    const state: DiveState = {
      ...fixture({}, FRAGMENTS_PER_ARTIFACT),
      oxygen: 40,
      score: 1000,
    };

    expect(canAssemble(state)).toBe(true);

    const done = assembleArtifact(state);
    expect(done.status).toBe('restored');
    expect(done.score).toBe(1000 + 1500 + 40 * 5);
    expect(summarise(done).outcome).toBe('restored');
    expect(summarise(done).artifact).toBe('TIDAL CROWN');
  });
});
