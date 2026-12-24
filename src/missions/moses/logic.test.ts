import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { PLACES, isHidden, logic } from './logic.ts';

const start = () => {
  const run = new Run(logic, 'mittel', 1);
  run.state.story = null;
  return run;
};

test('nobody sees the sister among the reeds', () => {
  for (const place of PLACES) {
    const run = start();
    run.state.sister.x = place;
    for (let i = 0; i < 60 * 25; i++) run.step(NO_INPUT, 1 / 60);
    expect(run.state.seen).toBe(0);
  }
});

test('whoever is seen goes back only one hiding place', () => {
  const run = start();
  Object.assign(run.state, { place: 2, looked: true });
  run.state.sister.x = 414;
  expect(isHidden(414)).toBe(false);
  while (run.state.seen === 0) run.step(NO_INPUT, 1 / 60);
  for (let i = 0; i < 60; i++) run.step(NO_INPUT, 1 / 60);
  expect(run.state.sister.x).toBe(PLACES[2]);
  expect(run.state.place).toBe(2);
});

test('she looks at the basket before she goes on', () => {
  const run = start();
  Object.assign(run.state, { place: 1, looked: false });
  run.state.sister.x = PLACES[1];
  for (let i = 0; i < 90; i++) run.step({ ...NO_INPUT, x: 1 }, 1 / 60);
  expect(isHidden(run.state.sister.x)).toBe(true);
});
