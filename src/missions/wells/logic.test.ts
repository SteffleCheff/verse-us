import { expect, test } from 'vitest';
import settings from './settings.json';
import { Run, seededRandom } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { COLS, ROWS, at, dropsAt, logic, wayTo } from './logic.ts';

const start = (seed = 1) => {
  const run = new Run(logic, 'schwer', seed);
  run.state.story = null;
  return run;
};
const a = { ...NO_INPUT, a: true, aHit: true };

test('water can always be reached', () => {
  const random = seededRandom(5);
  for (let i = 0; i < 40; i++) {
    const { state } = start(Math.floor(random() * 1e6));
    expect(wayTo(state, state.digger, state.water)).not.toBeNull();
  }
});

test('more drops mean that the water is nearer', () => {
  const water = { col: 8, row: 3 };
  expect(dropsAt({ water }, { col: 8, row: 1 })).toBe(3);
  expect(dropsAt({ water }, { col: 8, row: -1 })).toBe(2);
  expect(dropsAt({ water }, { col: 0, row: -1 })).toBe(1);
});

test('earth can be dug, stone cannot', () => {
  const run = start();
  run.state.ground = Array(COLS * ROWS).fill('earth');
  run.state.ground[COLS + 3] = 'stone';
  run.state.water = { col: 12, row: 4 };
  run.step(a, 0.01);
  expect(at(run.state, { col: 3, row: 0 })).toBe('open');
  run.state.digger.row = 0;
  run.state.digger.wait = 0;
  run.step(a, 0.01);
  expect(at(run.state, { col: 3, row: 1 })).toBe('stone');
  expect(run.state.digs).toBe(1);
});

test('finding water ends the well, and fewer digs give more points', () => {
  const run = start();
  run.state.ground = Array(COLS * ROWS).fill('open');
  run.state.water = { col: 3, row: 0 };
  run.state.ground[3] = 'earth';
  run.step(a, 0.01);
  expect(run.state).toMatchObject({ phase: 'found', score: settings.wellPoints + settings.bonus - settings.digCost });
});
