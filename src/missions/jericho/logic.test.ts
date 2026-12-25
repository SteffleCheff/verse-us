import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { LAPS, dayOf, logic } from './logic.ts';

const start = () => {
  const run = new Run(logic, 'schwer', 3);
  run.state.story = null;
  return run;
};

test('once a day for six days, seven times on the seventh', () => {
  const days = Array.from({ length: LAPS }, (_, lap) => dayOf(lap));
  expect(days).toEqual([1, 2, 3, 4, 5, 6, 7, 7, 7, 7, 7, 7, 7]);
});

test('a step counts only near its moment', () => {
  const run = start();
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  expect(run.state.hits).toBe(0);
  while (run.state.clock < run.state.signs[0].at) run.step(NO_INPUT, 1 / 60);
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  expect(run.state.hits).toBe(1);
});

test('whoever shouts too early three times loses, and the wall stands', () => {
  const run = start();
  for (let i = 0; i < 3; i++) {
    expect(run.state.lost).toBe(false);
    run.step({ ...NO_INPUT, b: true, bHit: true }, 1 / 60);
  }
  expect(run.state).toMatchObject({ lost: true, done: false, phase: 'marching' });
});
