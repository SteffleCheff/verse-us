import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { POUR, logic } from './logic.ts';

const hold = { ...NO_INPUT, a: true };
const start = () => {
  const run = new Run(logic, 'leicht', 3);
  run.state.story = null;
  Object.assign(run.state.child, POUR);
  Object.assign(run.state.jars[0], { ...POUR, at: 'mother' });
  return run;
};
const steps = (run: ReturnType<typeof start>, input: typeof hold, count: number) => {
  for (let i = 0; i < count; i++) run.step(input, 1 / 60);
};

test('the oil rises while A is held, and a jar that is half full can be filled later', () => {
  const run = start();
  steps(run, hold, 30);
  steps(run, NO_INPUT, 30);
  const [jar] = run.state.jars;
  expect(jar.full).toBe(false);
  expect(jar.level).toBeGreaterThan(0.3);
  steps(run, hold, 44);
  steps(run, NO_INPUT, 1);
  expect(jar.full).toBe(true);
  expect(run.state.score).toBeGreaterThan(5);
});

test('running over is harmless: the jar is full, only without the extra points', () => {
  const run = start();
  steps(run, hold, 200);
  expect(run.state.jars[0]).toMatchObject({ full: true });
  expect(run.state.score).toBe(0);
});

test('the brother carries a full jar away', () => {
  const run = start();
  Object.assign(run.state.jars[0], { full: true, level: 1 });
  run.step({ ...NO_INPUT, b: true, bHit: true }, 1 / 60);
  expect(run.state.jars[0].at).toBe('brother');
  steps(run, NO_INPUT, 300);
  expect(run.state.jars[0].at).toBe('home');
});
