import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic, type Kind } from './logic.ts';

function meet(kind: Kind, input = NO_INPUT, lanes: number[] = []) {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  run.state.things = [{ kind, away: 90, lanes, side: 1, passed: false }];
  for (let i = 0; i < 24; i++) run.step({ ...input, aHit: i === 0 && input.aHit }, 1 / 60);
  return run.state;
}

test('each thing in the way has its own answer', () => {
  expect(meet('bench').stumbles).toBe(1);
  expect(meet('bench', { ...NO_INPUT, a: true, aHit: true }).stumbles).toBe(0);
  expect(meet('cloth').stumbles).toBe(1);
  expect(meet('cloth', { ...NO_INPUT, b: true }).stumbles).toBe(0);
  expect(meet('jars', NO_INPUT, [0, 1]).stumbles).toBe(1);
  expect(meet('jars', { ...NO_INPUT, x: -1 }, [0, 1]).stumbles).toBe(0);
});

test('at a corner the stick turns, and without it he stumbles round it', () => {
  const good = meet('corner', { ...NO_INPUT, x: 1 });
  expect([good.corridor, good.stumbles]).toEqual([1, 0]);
  const late = meet('corner');
  expect([late.corridor, late.stumbles]).toEqual([1, 1]);
});

test('he gets outside even when nobody plays', () => {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  while (!run.state.done && run.state.time < 200) run.step(NO_INPUT, 1 / 60);
  expect(run.state.done).toBe(true);
  expect(run.state.stars).toBe(1);
});
