import { getSite } from '../src/game/diveSites';
import { CellContent } from '../src/game/ruinGenerator';
import { DiveState, applyScan, createDive } from '../src/game/scanEngine';

function fixture(seed: Record<number, CellContent>, assistOn = true): DiveState {
  const base = createDive(getSite(0), 0, 0, assistOn);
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

describe('scan reveal', () => {
  it('reveals a moonstone, banks it and moves the diver onto the cell', () => {
    const state = fixture({ 26: 'moonstone' });
    const next = applyScan(state, 26);

    expect(next.revealed[26]).toBe(true);
    expect(next.moonstones).toBe(1);
    expect(next.diver).toBe(26);
    expect(next.score).toBe(120);
    expect(next.streak).toBe(1);
    expect(next.scans).toBe(1);
    expect(next.lastEvent).toBe('moonstone');
  });

  it('gains nothing from silt and resets the streak', () => {
    const state = applyScan(fixture({ 26: 'moonstone', 25: 'silt' }), 26);
    const next = applyScan(state, 25);

    expect(next.revealed[25]).toBe(true);
    expect(next.moonstones).toBe(1);
    expect(next.streak).toBe(0);
    expect(next.lastEvent).toBe('silt');
  });

  it('never re-scans an already revealed cell', () => {
    const once = applyScan(fixture({ 26: 'moonstone' }), 26);
    const twice = applyScan(once, 26);

    expect(twice).toBe(once);
    expect(twice.scans).toBe(1);
  });
});
