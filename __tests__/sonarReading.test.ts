import { getSite } from '../src/game/diveSites';
import { CellContent } from '../src/game/ruinGenerator';
import { DiveState, applyScan, createDive, sonarCount } from '../src/game/scanEngine';

function cells(seed: Record<number, CellContent>): CellContent[] {
  const contents: CellContent[] = new Array(36).fill('silt');
  Object.keys(seed).forEach(key => {
    contents[Number(key)] = seed[Number(key)];
  });
  return contents;
}

function fixture(seed: Record<number, CellContent>): DiveState {
  const base = createDive(getSite(0), 0, 0, true);
  const contents = cells(seed);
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

describe('sonar adjacency reading', () => {
  it('counts moonstones and fragments in the 8 neighbours', () => {
    // neighbours of 14 (row 2, col 2): 7,8,9,13,15,19,20,21
    const contents = cells({ 8: 'moonstone', 15: 'fragment', 20: 'air', 21: 'shaft' });

    expect(sonarCount(contents, 14)).toBe(2);
  });

  it('reads 0 for an empty block so nine cells can be skipped', () => {
    const contents = cells({ 0: 'moonstone' });

    expect(sonarCount(contents, 21)).toBe(0);
  });

  it('clamps at the board edges', () => {
    const contents = cells({ 1: 'moonstone', 6: 'fragment', 7: 'moonstone' });

    expect(sonarCount(contents, 0)).toBe(3);
  });

  it('writes the reading onto the cell permanently when it is scanned', () => {
    const state = applyScan(fixture({ 25: 'moonstone', 27: 'fragment' }), 26);

    expect(state.sonar[26]).toBe(2);
    expect(state.sonar[20]).toBe(-1);
  });
});
