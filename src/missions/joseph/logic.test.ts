import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { COLUMNS, ROWS, SHAPES, fits, logic, turned, type Piece } from './logic.ts';
import settings from './settings.json';

const start = () => {
  const run = new Run(logic, 'mittel', 1);
  run.state.story = null;
  return run;
};
const drop = { ...NO_INPUT, b: true, bHit: true };

test('four turns bring every shape back', () => {
  SHAPES.forEach((cells, kind) => {
    const piece: Piece = { kind, cells, x: 0, y: 0 };
    const sorted = (p: Piece) => p.cells.map(String).sort();
    expect(sorted(turned(turned(turned(turned(piece)))))).toEqual(sorted(piece));
  });
});

test('a full row is a year and makes room', () => {
  const run = start();
  run.state.store[ROWS - 1] = Array(COLUMNS).fill(0);
  run.state.store[ROWS - 1][0] = run.state.store[ROWS - 1][1] = null;
  run.state.piece = { kind: 0, cells: SHAPES[0], x: 0, y: 0 };
  run.step(drop, 0.02);
  expect(run.state.full).toEqual([ROWS - 1]);
  run.step(NO_INPUT, settings.clearSeconds);
  expect(run.state.year).toBe(1);
  expect(run.state.store.flat().every((cell) => cell === null)).toBe(true);
});

test('a storehouse that is too high does not end the game', () => {
  const run = start();
  for (let i = 0; i < 40; i++) run.step(drop, 0.02);
  expect(run.state.done).toBe(false);
  expect(fits(run.state.store, run.state.piece)).toBe(true);
});

test('a piece stays inside at the wall when it turns', () => {
  const run = start();
  run.state.piece = turned({ kind: 1, cells: SHAPES[1], x: COLUMNS - 1, y: 2 });
  run.step({ ...NO_INPUT, a: true, aHit: true }, 0.02);
  expect(fits(run.state.store, run.state.piece)).toBe(true);
  expect(run.state.piece.cells.every(([, y]) => y === 0)).toBe(true);
});
