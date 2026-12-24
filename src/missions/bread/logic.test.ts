import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { PLACES, STORE, logic } from './logic.ts';
import settings from './settings.json';

const a = { ...NO_INPUT, a: true, aHit: true };
const start = () => {
  const run = new Run(logic, 'leicht', 3);
  run.state.story = null;
  run.step(NO_INPUT, 0.01);
  run.step(NO_INPUT, 0.01);
  return run;
};

test('two groups ask, one for bread and one for fish', () => {
  const wishes = start().state.groups.flatMap(({ wish }) => wish ?? []);
  expect(wishes.sort()).toEqual(['bread', 'fish']);
});

test('only what a group asked for helps, and nothing ever runs out', () => {
  const run = start();
  const group = run.state.groups.find(({ wish }) => wish === 'bread')!;
  Object.assign(run.state.helper, PLACES.fish);
  run.step(a, 0.01);
  Object.assign(run.state.helper, { x: group.x, y: group.y });
  run.step(a, 0.01);
  expect(run.state).toMatchObject({ served: 0, food: 'fish' });
  Object.assign(run.state.helper, PLACES.bread);
  run.step(a, 0.01);
  Object.assign(run.state.helper, { x: group.x, y: group.y });
  run.step(a, 0.01);
  expect(run.state).toMatchObject({ served: 1, food: null });
});

test('exactly twelve baskets are left over', () => {
  expect(settings.baskets).toBe(12);
  const run = start();
  Object.assign(run.state, { phase: 'collect', carried: 2, brought: 10 });
  Object.assign(run.state.helper, STORE);
  run.step(a, 0.01);
  expect(run.state).toMatchObject({ brought: 12, done: true });
});
