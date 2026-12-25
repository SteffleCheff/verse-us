import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic } from './logic.ts';

/** Decides about every man, the first ones wrongly. */
function answer(wrong: number) {
  const run = new Run(logic, 'mittel', 4);
  run.state.story = null;
  while (!run.finished && !run.state.done) {
    const { man, gideon } = run.state;
    gideon.x = man.x;
    const rightly = run.state.number >= wrong;
    const a = man.phase === 'drinking' && man.laps === rightly;
    const b = man.phase === 'drinking' && man.laps !== rightly;
    run.step({ ...NO_INPUT, a, b, aHit: a, bHit: b }, 1 / 60);
  }
  return run.state;
}

test('each wrong answer costs a star, the third one the game', () => {
  expect([0, 1, 2].map((wrong) => answer(wrong).stars)).toEqual([3, 2, 1]);
  expect(answer(3)).toMatchObject({ mistakes: 3, lost: true, done: false });
});

test('a wrong answer does not change how the men drank', () => {
  expect(answer(2).staying).toBe(5);
  expect(answer(0).staying).toBe(5);
});
