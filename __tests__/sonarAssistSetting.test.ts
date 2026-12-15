import { getSite } from '../src/game/diveSites';
import { getProgress, resetProgress, setAssist, subscribe } from '../src/game/progress';
import { CellContent } from '../src/game/ruinGenerator';
import { DiveState, applyScan, createDive } from '../src/game/scanEngine';
import { moonstoneBase, moonstonePoints } from '../src/game/scoring';

function fixture(seed: Record<number, CellContent>, assistOn: boolean): DiveState {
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

describe('sonar assist setting', () => {
  beforeEach(() => resetProgress());

  it('is on by default and persists for the session', () => {
    expect(getProgress().assistOn).toBe(true);

    setAssist(false);
    expect(getProgress().assistOn).toBe(false);

    setAssist(true);
    expect(getProgress().assistOn).toBe(true);
  });

  it('notifies subscribers so the menu re-renders', () => {
    let hits = 0;
    const unsubscribe = subscribe(() => {
      hits += 1;
    });

    setAssist(false);
    setAssist(false); // no-op, value unchanged
    expect(hits).toBe(1);

    unsubscribe();
    setAssist(true);
    expect(hits).toBe(1);
  });

  it('pays blind salvage 25 percent more per moonstone', () => {
    expect(moonstoneBase(true)).toBe(120);
    expect(moonstoneBase(false)).toBe(150);
    expect(moonstonePoints(5, false)).toBe(450);
  });

  it('carries the choice into the dive scoring', () => {
    const assisted = applyScan(fixture({ 26: 'moonstone' }, true), 26);
    const blind = applyScan(fixture({ 26: 'moonstone' }, false), 26);

    expect(assisted.assistOn).toBe(true);
    expect(assisted.score).toBe(120);
    expect(blind.assistOn).toBe(false);
    expect(blind.score).toBe(150);
  });

  it('still records the adjacency reading so the board can hide it in the UI', () => {
    const blind = applyScan(fixture({ 25: 'moonstone', 26: 'silt' }, false), 26);

    expect(blind.sonar[26]).toBe(1);
  });
});
