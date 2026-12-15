import { getSite } from '../src/game/diveSites';
import { CellContent } from '../src/game/ruinGenerator';
import {
  DiveState,
  applyScan,
  canScan,
  createDive,
  scanCost,
} from '../src/game/scanEngine';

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

describe('oxygen routes', () => {
  it('prices a scan by the swim distance', () => {
    expect(scanCost(32, 26)).toBe(6); // one step up
    expect(scanCost(32, 2)).toBe(14); // five steps up
    expect(scanCost(32, 33)).toBe(6);
  });

  it('deducts the cost from the tank', () => {
    const next = applyScan(fixture({}), 2);

    expect(next.oxygen).toBe(100 - 14);
    expect(next.lastCost).toBe(14);
  });

  it('a tight adjacent chain buys far more scans than a scattered one', () => {
    let tight = fixture({});
    [26, 20, 14, 8].forEach(cell => {
      tight = applyScan(tight, cell);
    });

    let scattered = fixture({});
    [2, 33, 5, 30].forEach(cell => {
      scattered = applyScan(scattered, cell);
    });

    expect(tight.oxygen).toBeGreaterThan(scattered.oxygen);
  });

  it('refuses a cell that costs more air than is left', () => {
    const low: DiveState = { ...fixture({}), oxygen: 8 };

    expect(canScan(low, 33)).toBe(true); // adjacent, costs 6
    expect(canScan(low, 2)).toBe(false); // five steps, costs 14
    expect(applyScan(low, 2)).toBe(low);
  });

  it('ends the dive as depleted when the tank empties', () => {
    const low: DiveState = { ...fixture({}), oxygen: 6 };
    const next = applyScan(low, 33);

    expect(next.oxygen).toBe(0);
    expect(next.status).toBe('depleted');
  });

  it('a collapsed shaft costs air and pushes the diver back to the entry', () => {
    const next = applyScan(fixture({ 26: 'shaft' }), 26);

    expect(next.diver).toBe(32);
    expect(next.oxygen).toBe(100 - 6 - 20);
    expect(next.streak).toBe(0);
    expect(next.lastEvent).toBe('shaft');
  });
});
