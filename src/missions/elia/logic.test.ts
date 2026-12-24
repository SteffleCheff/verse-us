import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { RUNNER_X, logic, type Kind } from './logic.ts';

function meet(kind: Kind, input = NO_INPUT) {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  run.state.obstacles = [{ x: RUNNER_X + 60, kind, passed: false }];
  run.state.nextObstacle = 99;
  for (let i = 0; i < 30; i++) run.step(input, 1 / 60);
  return run.state;
}

test('jumping clears puddles and stones, ducking clears branches', () => {
  const jump = { ...NO_INPUT, a: true, aHit: true };
  expect(meet('puddle', jump).stumbles).toBe(0);
  expect(meet('rock', jump).stumbles).toBe(0);
  expect(meet('branch', { ...NO_INPUT, b: true }).stumbles).toBe(0);
});

test('after a stumble the chariot comes close but never overtakes', () => {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  while (!run.state.done) {
    run.step(NO_INPUT, 1 / 60);
    expect(run.state.chariot).toBeGreaterThanOrEqual(90);
  }
  expect(run.state.stumbles).toBeGreaterThan(20);
  expect(run.state.stars).toBe(1);
});
