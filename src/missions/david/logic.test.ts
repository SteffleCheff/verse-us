import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic } from './logic.ts';

const start = () => {
  const run = new Run(logic, 'mittel', 5);
  run.state.story = null;
  return run;
};

test('a wild animal that takes a sheep waits at the bushes and never leaves with it', () => {
  const run = start();
  run.state.david.x = 480;
  for (let i = 0; i < 60 * 90; i++) run.step(NO_INPUT, 1 / 60);
  const { raider, sheep, done } = run.state;
  expect(sheep).toHaveLength(8);
  expect(done).toBe(false);
  if (raider?.phase === 'carrying') expect(raider.x).toBeGreaterThan(20);
  sheep.forEach((one) => {
    expect(one.x).toBeGreaterThan(20);
    expect(one.x).toBeLessThan(940);
  });
});

test('David brings the sheep back from the lion', () => {
  const run = start();
  while (run.state.raider?.phase !== 'carrying') run.step(NO_INPUT, 1 / 60);
  Object.assign(run.state.david, { x: run.state.raider.x, y: run.state.raider.y });
  const { prey } = run.state.raider;
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  expect(run.state.rescued).toBe(1);
  expect(prey.mood).toBe('following');
});
