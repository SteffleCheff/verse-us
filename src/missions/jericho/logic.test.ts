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

test('the wall stands until the signal, also when someone shouts early', () => {
  const run = start();
  let phase = '';
  for (let i = 0; i < 60 * 140 && phase !== 'shouting'; i++) {
    run.step({ ...NO_INPUT, b: true, bHit: i % 60 === 0 }, 1 / 60);
    phase = run.state.phase;
    expect(phase).not.toBe('falling');
  }
  expect(phase).toBe('shouting');
  expect(run.state.lap).toBe(LAPS);
});
