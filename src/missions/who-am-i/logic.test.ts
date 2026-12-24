import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { textsOf } from '../../core/i18n.ts';
import { NO_INPUT } from '../../core/input.ts';
import { DOORS, PEOPLE, logic } from './logic.ts';

test('every person has a name and three clues', () => {
  const texts = textsOf('who-am-i', 'de');
  const keys = PEOPLE.flatMap((person) => [`name.${person}`, `clue.${person}.1`, `clue.${person}.2`, `clue.${person}.3`]);
  expect(keys.filter((key) => !texts[key])).toEqual([]);
});

test('in every round exactly one house is right, and nobody is asked for twice', () => {
  for (let seed = 1; seed < 40; seed++) {
    const { state } = new Run(logic, 'schwer', seed);
    expect(new Set(state.asked).size).toBe(5);
    expect(new Set(state.houses).size).toBe(5);
    expect(state.houses).toContain(state.answer);
  }
});

test('fewer clues and fewer wrong doors give more points', () => {
  const run = new Run(logic, 'schwer', 2);
  const { state } = run;
  state.story = null;
  const wrong = state.houses.findIndex((one) => one !== state.answer);
  state.child.x = DOORS[wrong];
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  expect(state.score).toBe(0);
  for (let i = 0; i < 120; i++) run.step(NO_INPUT, 1 / 60);
  run.step({ ...NO_INPUT, b: true, bHit: true }, 1 / 60);
  state.child.x = DOORS[state.houses.indexOf(state.answer)];
  run.step({ ...NO_INPUT, a: true, aHit: true }, 1 / 60);
  expect(state.score).toBe(15);
});
