import { AIR_POCKET, OXYGEN_MAX } from '../src/constants/config';
import { getSite } from '../src/game/diveSites';
import { CellContent } from '../src/game/ruinGenerator';
import { DiveState, applyScan, createDive } from '../src/game/scanEngine';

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

describe('air pockets', () => {
  it('refills the tank so the drain meter is never one-way', () => {
    const low: DiveState = { ...fixture({ 26: 'air' }), oxygen: 50 };
    const next = applyScan(low, 26);

    expect(next.oxygen).toBe(50 - 6 + AIR_POCKET);
    expect(next.lastEvent).toBe('air');
  });

  it('never fills past the site maximum', () => {
    const next = applyScan(fixture({ 26: 'air' }), 26);

    expect(next.oxygen).toBe(OXYGEN_MAX);
  });

  it('leaves the streak untouched', () => {
    let state = applyScan(fixture({ 26: 'moonstone', 20: 'air' }), 26);
    expect(state.streak).toBe(1);

    state = applyScan(state, 20);
    expect(state.streak).toBe(1);
  });
});
