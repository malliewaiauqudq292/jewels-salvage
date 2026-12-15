import { getSite } from '../src/game/diveSites';
import { CellContent } from '../src/game/ruinGenerator';
import { DiveState, applyScan, createDive } from '../src/game/scanEngine';
import { moonstonePoints, streakMultiplier } from '../src/game/scoring';

function fixture(seed: Record<number, CellContent>): DiveState {
  const base = createDive(getSite(0), 0, 0, true);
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

describe('salvage streak multiplier', () => {
  it('steps up at 3 and again at 5', () => {
    expect(streakMultiplier(0)).toBe(1);
    expect(streakMultiplier(2)).toBe(1);
    expect(streakMultiplier(3)).toBe(2);
    expect(streakMultiplier(4)).toBe(2);
    expect(streakMultiplier(5)).toBe(3);
    expect(moonstonePoints(3, true)).toBe(240);
  });

  it('pays the multiplier on a chain of finds', () => {
    let state = fixture({
      26: 'moonstone',
      20: 'moonstone',
      14: 'moonstone',
      8: 'moonstone',
    });
    [26, 20, 14, 8].forEach(cell => {
      state = applyScan(state, cell);
    });

    expect(state.streak).toBe(4);
    expect(state.score).toBe(120 + 120 + 240 + 240);
  });

  it('is reset by silt and by a collapsed shaft', () => {
    let state = fixture({ 26: 'moonstone', 20: 'moonstone', 14: 'silt' });
    state = applyScan(state, 26);
    state = applyScan(state, 20);
    expect(state.streak).toBe(2);

    state = applyScan(state, 14);
    expect(state.streak).toBe(0);

    let hazard = fixture({ 26: 'moonstone', 20: 'shaft' });
    hazard = applyScan(hazard, 26);
    hazard = applyScan(hazard, 20);
    expect(hazard.streak).toBe(0);
  });
});
