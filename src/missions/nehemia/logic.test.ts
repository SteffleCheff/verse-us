import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { CART, logic } from './logic.ts';
import settings from './settings.json';

const press = { ...NO_INPUT, a: true, aHit: true };
const start = () => {
  const run = new Run(logic, 'mittel', 2);
  run.state.story = null;
  return run;
};

test('a stone fits only in the right gap and turned the right way', () => {
  const game = start();
  game.state.builder.x = CART;
  game.step(press, 1 / 60);
  const stone = game.state.stone!;
  const goal = game.state.gaps.find((gap) => gap.shape === stone.shape && gap.turn !== stone.turn)!;
  game.state.builder.x = goal.x;
  game.step(press, 1 / 60);
  expect(game.state.placed).toBe(0);
  while (stone.turn !== goal.turn) game.step({ ...NO_INPUT, b: true, bHit: true }, 1 / 60);
  game.step(press, 1 / 60);
  expect(game.state.placed).toBe(1);
  expect(goal.filled).toBe(true);
});

test('ten gaps with all seven shapes, and the last stone is laid on day 52', () => {
  const { state } = start();
  expect(settings.days.at(-1)).toBe(52);
  expect(settings.days).toHaveLength(10);
  expect(state.gaps).toHaveLength(10);
  expect(new Set(state.gaps.map((gap) => gap.shape)).size).toBe(7);
});
