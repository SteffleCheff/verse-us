import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { ALL, CARTS, logic, partX } from './logic.ts';
import settings from './settings.json';

const pressA = { ...NO_INPUT, a: true, aHit: true };
const pressB = { ...NO_INPUT, b: true, bHit: true };
const start = () => {
  const run = new Run(logic, 'medium', 2);
  run.state.story = null;
  return run;
};

test('a stone from the cart makes the wall higher', () => {
  const run = start();
  run.state.nehemiah.x = CARTS[0];
  run.step(pressA, 0.01);
  run.state.nehemiah.x = partX(2);
  run.step(pressA, 0.01);
  expect(run.state.wall).toEqual([0, 0, 1, 0, 0, 0]);
});

test('enemies go away only when the horn calls everybody to the right place', () => {
  const run = start();
  run.state.enemies = { part: 0, waited: 0 };
  run.state.nehemiah.x = partX(5);
  run.step(pressB, 0.01);
  for (let i = 0; i < 50; i++) run.step(NO_INPUT, 0.1);
  expect(run.state.enemies).not.toBeNull();
  run.state.nehemiah.x = partX(0);
  run.step(pressB, 0.01);
  for (let i = 0; i < 50; i++) run.step(NO_INPUT, 0.1);
  expect(run.state.enemies).toBeNull();
});

test('the game is lost when nobody comes three times', () => {
  const run = start();
  run.state.enemies = { part: 0, waited: 0 };
  run.state.nehemiah.x = partX(5);
  for (let i = 0; i < settings.comeSeconds * 25; i++) run.step(NO_INPUT, 0.1);
  expect(run.state).toMatchObject({ mistakes: 2, lost: false });
  for (let i = 0; i < settings.comeSeconds * 10; i++) run.step(NO_INPUT, 0.1);
  expect(run.state).toMatchObject({ mistakes: 3, lost: true, done: false });
});

test('the wall is finished on day 52', () => {
  const run = start();
  run.state.wall = [3, 4, 4, 4, 4, 4];
  run.state.placed = ALL - 1;
  run.state.carried = 1;
  run.state.nehemiah.x = partX(0);
  run.step(pressA, 0.01);
  expect(run.state.done).toBe(true);
  expect(run.state.day).toBe(52);
  expect(settings.days).toBe(52);
});
