import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { TENT, logic, need } from './logic.ts';
import settings from './settings.json';

const a = { ...NO_INPUT, a: true, aHit: true };
const b = { ...NO_INPUT, b: true, bHit: true };
const start = () => {
  const run = new Run(logic, 'mittel', 3);
  run.state.story = null;
  return run;
};

test('only the exact amount can be brought home', () => {
  const run = start();
  Object.assign(run.state.child, TENT);
  run.state.basket = need(run.state) + 1;
  run.step(a, 0.01);
  expect(run.state.exact).toBe(0);
  run.step(b, 0.01);
  run.step(a, 0.01);
  expect(run.state).toMatchObject({ exact: 1, basket: need(run.state) });
});

test('when the sun is hot the next morning comes, also without a full basket', () => {
  const run = start();
  for (let i = 0; i < (settings.daySeconds[0] + settings.nightSeconds) * 60 + 5; i++) run.step(NO_INPUT, 1 / 60);
  expect(run.state).toMatchObject({ day: 1, exact: 0, done: false });
});

test('twice as much is needed on the sixth morning, and then comes the day of rest', () => {
  expect(settings.need).toHaveLength(6);
  expect(settings.need[5]).toBe(settings.need[4] * 2);
  const run = start();
  Object.assign(run.state, { day: 5, night: 0.01 });
  run.step(NO_INPUT, 0.02);
  expect(run.state).toMatchObject({ done: true, patches: [] });
});
