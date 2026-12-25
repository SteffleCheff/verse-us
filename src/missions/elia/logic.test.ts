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
  expect(meet('puddle', jump).mistakes).toBe(0);
  expect(meet('rock', jump).mistakes).toBe(0);
  expect(meet('branch', { ...NO_INPUT, b: true }).mistakes).toBe(0);
});

test('after a stumble the chariot comes close, after the third one the game is lost', () => {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  while (!run.finished) {
    run.step(NO_INPUT, 1 / 60);
    expect(run.state.chariot).toBeGreaterThanOrEqual(90);
  }
  expect(run.state).toMatchObject({ lost: true, done: false, mistakes: 3 });
});

test('a jump pressed just before landing still counts', () => {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  Object.assign(run.state, { height: 20, rising: -300, nextObstacle: 99 });
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  for (let i = 0; i < 8; i++) run.step({ ...NO_INPUT, a: true }, 1 / 60);
  expect(run.state.rising).toBeGreaterThan(0);
});

test('one mistake does not lead to the next', () => {
  const run = new Run(logic, 'schwer', 1);
  run.state.story = null;
  run.state.nextObstacle = 99;
  run.state.obstacles = [60, 160].map((away) => ({ x: RUNNER_X + away, kind: 'rock', passed: false }));
  for (let i = 0; i < 50; i++) run.step(NO_INPUT, 1 / 60);
  expect(run.state.mistakes).toBe(1);
});
