import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { FISH, logic, type NetState } from './logic.ts';

const a = { ...NO_INPUT, a: true, aHit: true };
const b = { ...NO_INPUT, b: true, bHit: true };
const start = (change: Partial<NetState> = {}) => {
  const run = new Run(logic, 'medium', 3);
  Object.assign(run.state, { story: null }, change);
  return run;
};

test('the net gets full wherever it falls', () => {
  const run = start({ aim: 180 });
  run.step(a, 0.01);
  expect(run.state).toMatchObject({ phase: 'sinking', score: 0 });
  run.step(NO_INPUT, 2);
  expect(run.state).toMatchObject({ phase: 'row', story: { key: 'full' } });
});

test('a pull on the beat is stronger than one beside it, and counts once for each beat', () => {
  const [good, weak] = [start({ phase: 'row', beat: 1 }), start({ phase: 'row', beat: 1.5 })];
  good.step(a, 0.001);
  weak.step(a, 0.001);
  expect(good.state.boat.speed).toBeGreaterThan(weak.state.boat.speed);
  expect(weak.state.boat.speed).toBeGreaterThan(0);
  good.step(a, 0.001);
  expect(good.state).toMatchObject({ good: 1, pulls: 2 });
});

test('everybody pulls together only after enough good pulls', () => {
  const run = start({ phase: 'row', power: 3 });
  run.step(b, 0.001);
  expect(run.state.boat.speed).toBe(0);
  run.state.power = 4;
  run.step(b, 0.001);
  expect(run.state.boat.speed).toBeGreaterThan(100);
});

test('a rock only slows the boat down', () => {
  const run = start({ phase: 'row', rocks: [{ x: 0, y: 340, hit: false }], boat: { x: 0, y: 340, speed: 100 } });
  run.step(NO_INPUT, 0.01);
  expect(run.state.boat.speed).toBeGreaterThan(10);
  expect(run.state.boat.speed).toBeLessThan(30);
});

test('exactly 153 fish come ashore', () => {
  const run = start({ phase: 'haul', fish: 150 });
  run.step(a, 0.001);
  expect(run.state).toMatchObject({ fish: FISH, done: true });
  expect(FISH).toBe(153);
});
