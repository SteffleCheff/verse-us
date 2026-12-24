import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { Edges } from '../../core/input.ts';
import { bot } from './demo.ts';
import { logic } from './logic.ts';
import settings from './settings.json';

test('seven of each clean kind come, and two of the others', () => {
  const { groups } = new Run(logic, 'leicht', 1).state;
  expect(groups.map((group) => [group.kind, group.animals.length])).toEqual([['sheep', 7], ['elephant', 2]]);
  expect(settings.groups.filter((group) => group.clean)).toHaveLength(3);
});

test('an animal that nibbles waits until it is called', () => {
  const run = new Run(logic, 'leicht', 1);
  const edges = new Edges();
  let sawNibbling = false;
  for (let i = 0; i < 60 * 200 && !run.finished; i++) {
    const stick = bot(run.state, false);
    const nibbling = run.state.groups.some((group) => group.animals.some((animal) => animal.nibbling));
    sawNibbling ||= nibbling;
    // Without calling, the group never boards.
    if (nibbling && i % 200 !== 0) stick.b = false;
    run.step(edges.next(stick), 1 / 60);
  }
  expect(sawNibbling).toBe(true);
  expect(run.state.inside).toBe(settings.groups.length);
});
