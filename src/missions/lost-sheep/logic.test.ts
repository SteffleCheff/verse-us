import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic } from './logic.ts';

const press = { ...NO_INPUT, a: true, aHit: true };
const start = () => {
  const run = new Run(logic, 'leicht', 3);
  run.state.story = null;
  return run;
};

test('a wrong place shows a surprise and the search goes on', () => {
  const run = start();
  const wrong = run.state.places.find((place) => place !== run.state.hiding)!;
  Object.assign(run.state.shepherd, { x: wrong.x, y: wrong.y });
  run.step(press, 0.01);
  expect(run.state).toMatchObject({ carrying: false, surprises: 1 });
});

test('the sheep is found in its place and must be carried home', () => {
  const run = start();
  Object.assign(run.state.shepherd, { x: run.state.hiding.x, y: run.state.hiding.y });
  run.step(press, 0.01);
  expect(run.state).toMatchObject({ carrying: true, done: false });
  run.state.story = null;
  run.state.shepherd.x = 200;
  run.step(NO_INPUT, 0.01);
  expect(run.state.done).toBe(true);
});
