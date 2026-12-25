import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { logic } from './logic.ts';

function answer(rightly: boolean) {
  const run = new Run(logic, 'medium', 4);
  run.state.story = null;
  while (!run.state.done) {
    const { man, gideon } = run.state;
    gideon.x = man.x;
    const a = man.phase === 'drinking' && man.laps === rightly;
    const b = man.phase === 'drinking' && man.laps !== rightly;
    run.step({ ...NO_INPUT, a, b, aHit: a, bHit: b }, 1 / 60);
  }
  return run.state;
}

test('right answers give three stars, wrong ones still finish with one star', () => {
  expect(answer(true)).toMatchObject({ right: 10, stars: 3 });
  expect(answer(false)).toMatchObject({ right: 0, stars: 1 });
});

test('a wrong answer does not change how the men drank', () => {
  expect(answer(false).staying).toBe(5);
  expect(answer(true).staying).toBe(5);
});
