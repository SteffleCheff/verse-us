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
  expect(meet('bench').mistakes).toBe(1);
  expect(meet('bench', { ...NO_INPUT, a: true, aHit: true }).mistakes).toBe(0);
  expect(meet('cloth').mistakes).toBe(1);
  expect(meet('cloth', { ...NO_INPUT, b: true }).mistakes).toBe(0);
  expect(meet('jars', NO_INPUT, [0, 1]).mistakes).toBe(1);
  expect(meet('jars', { ...NO_INPUT, x: -1 }, [0, 1]).mistakes).toBe(0);
});

test('at a corner the stick turns, and without it he stumbles round it', () => {
  const good = meet('corner', { ...NO_INPUT, x: 1 });
  expect([good.corridor, good.mistakes]).toEqual([1, 0]);
  const late = meet('corner');
  expect([late.corridor, late.mistakes]).toEqual([1, 1]);
});

test('three stumbles and the game is lost', () => {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  while (!run.finished && run.state.time < 200) run.step(NO_INPUT, 1 / 60);
  expect(run.state).toMatchObject({ mistakes: 3, lost: true, done: false });
});
