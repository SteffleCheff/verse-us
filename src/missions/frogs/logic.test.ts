import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { PLACES, logic } from './logic.ts';
import settings from './settings.json';

const start = () => {
  const run = new Run(logic, 'medium', 6);
  run.state.story = null;
  return run;
};

test('the plague goes on until the next day, whatever the child does', () => {
  const run = start();
  while (!run.state.done) run.step(NO_INPUT, 1 / 60);
  expect(run.state.time).toBeGreaterThanOrEqual(settings.seconds);
  expect(run.state.stars).toBe(1);
  for (let place = 0; place < 3; place++) expect(run.state.frogs.filter((frog) => frog.mode === 'sitting' && frog.goal === place).length).toBeLessThanOrEqual(settings.seats);
});

test('the broom chases frogs out of the house', () => {
  const run = start();
  while (!run.state.frogs.some((frog) => frog.mode === 'sitting')) run.step(NO_INPUT, 1 / 60);
  const frog = run.state.frogs.find((one) => one.mode === 'sitting')!;
  Object.assign(run.state.servant, PLACES[frog.goal]);
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  expect(frog.mode).toBe('leaving');
  for (let i = 0; i < 60 * 8; i++) run.step(NO_INPUT, 1 / 60);
  expect(run.state.frogs).not.toContain(frog);
});

test('no frog gets onto a place under the cloth', () => {
  const run = start();
  Object.assign(run.state.servant, PLACES[0]);
  run.step({ ...NO_INPUT, b: true, bHit: true }, 1 / 60);
  while (run.state.cover) {
    run.step(NO_INPUT, 1 / 60);
    expect(run.state.frogs.some((frog) => frog.mode === 'sitting' && frog.goal === 0)).toBe(false);
  }
});
