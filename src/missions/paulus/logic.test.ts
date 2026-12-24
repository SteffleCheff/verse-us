import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic } from './logic.ts';
import settings from './settings.json';

const start = () => {
  const run = new Run(logic, 'schwer', 4);
  run.state.story = null;
  return run;
};

test('all 276 people come ashore', () => {
  expect(settings.groups.reduce((sum, group) => sum + group, 0)).toBe(276);
  const run = start();
  for (let i = 0; i < 60 * 300 && !run.state.done; i++) {
    run.state.plank.tilt = 0;
    run.step(NO_INPUT, 1 / 60);
  }
  expect(run.state.safe).toBe(276);
});

test('after falling off, everyone climbs back on without a button', () => {
  const run = start();
  run.state.plank.tilt = 50;
  run.step(NO_INPUT, 1 / 60);
  expect(run.state.phase).toBe('climbing');
  for (let i = 0; i < 60 * 3; i++) run.step(NO_INPUT, 1 / 60);
  expect(run.state.phase).toBe('riding');
  expect(run.state.safe).toBe(0);
});

test('nobody stays level without balancing', () => {
  const run = start();
  let falls = 0;
  for (let i = 0; i < 60 * 40; i++) {
    run.step(NO_INPUT, 1 / 60);
    if (run.state.events.some((event) => event.type === 'fall')) falls++;
  }
  expect(falls).toBeGreaterThan(0);
});
