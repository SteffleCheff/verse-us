import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic, STAND } from './logic.ts';

const press = { ...NO_INPUT, a: true, aHit: true };

function carry(run: Run<ReturnType<typeof logic.create>>, day: number) {
  const { state } = run;
  state.child.x = state.pieces.find((piece) => piece.day === day)!.x;
  run.step(press, 1 / 60);
  state.child.x = STAND;
  run.step(press, 1 / 60);
}

test('only the piece that comes next makes the picture grow', () => {
  const run = new Run(logic, 'leicht', 3);
  run.state.story = null;
  carry(run, run.state.pieces[1].day);
  expect(run.state.growing).toBeNull();
  expect(run.state.held).toBeNull();
  for (let i = 0; i < 120; i++) run.step(NO_INPUT, 1 / 60);
  carry(run, 0);
  expect(run.state.growing).not.toBeNull();
});

test('two pieces to choose from at first, three from the third day on', () => {
  const run = new Run(logic, 'leicht', 3);
  run.state.story = null;
  for (let day = 0; day < 6; day++) {
    expect(run.state.pieces).toHaveLength(day < 2 ? 2 : 3);
    expect(new Set(run.state.pieces.map((piece) => piece.day)).size).toBe(run.state.pieces.length);
    carry(run, day);
    for (let i = 0; i < 200; i++) run.step(NO_INPUT, 1 / 60);
  }
  expect(run.state.days).toBe(6);
});
