import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { FAR, blocked, logic, type Kind } from './logic.ts';

const start = () => {
  const run = new Run(logic, 'leicht', 1);
  run.state.story = null;
  return run;
};
/** Something stands exactly between the sister and the basket. */
const inTheWay = (kind: Kind) => {
  const run = start();
  run.state.sister.x = 480;
  run.state.blocker = { kind, number: 0, x: 480, y: 380, goal: 480, facing: 1, mode: 'standing', left: 5 };
  return run;
};

test('the sister stays at a distance while she watches', () => {
  const run = start();
  for (let i = 0; i < 120; i++) run.step({ ...NO_INPUT, y: 1 }, 1 / 60);
  expect(run.state.sister.y).toBe(FAR);
});

test('time counts only while she sees the basket', () => {
  const run = inTheWay('person');
  run.step(NO_INPUT, 1 / 60);
  expect(run.state.seen).toBe(0);
  for (let i = 0; i < 60; i++) run.step({ ...NO_INPUT, x: -1 }, 1 / 60);
  expect(run.state.seen).toBeGreaterThan(0);
});

test('on tiptoe she looks over the reeds, but not over a person', () => {
  for (const [kind, hidden] of [['reeds', false], ['person', true]] as const) {
    const run = inTheWay(kind);
    run.step({ ...NO_INPUT, a: true }, 1 / 60);
    expect(blocked(run.state)).toBe(hidden);
  }
});

test('clapping sends animals away, but not people', () => {
  for (const [kind, mode] of [['cow', 'leaving'], ['birds', 'leaving'], ['person', 'standing']] as const) {
    const run = inTheWay(kind);
    run.step({ ...NO_INPUT, b: true, bHit: true }, 1 / 60);
    expect(run.state.blocker?.mode).toBe(mode);
  }
});
