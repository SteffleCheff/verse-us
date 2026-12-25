import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { GRANARY, YEARS, logic } from './logic.ts';
import settings from './settings.json';

const press = { ...NO_INPUT, a: true, aHit: true };
const start = () => {
  const run = new Run(logic, 'medium', 1);
  run.state.story = null;
  return run;
};
const pass = (run: ReturnType<typeof start>, years: number) => {
  for (const goal = run.state.year + years; run.state.year < goal; ) {
    run.state.story = null;
    run.step(NO_INPUT, 0.1);
  }
  run.state.story = null;
};

test('grain is carried into the granary, and what stays in the field is gone after the year', () => {
  const run = start();
  Object.assign(run.state.joseph, run.state.sheaves[0]);
  run.step(press, 0.01);
  expect(run.state.carried).toBe(1);
  Object.assign(run.state.joseph, GRANARY);
  run.step(press, 0.01);
  expect(run.state.stock).toBe(1);
  pass(run, 1);
  expect(run.state.sheaves).toHaveLength(settings.sheaves);
  expect(run.state.stock).toBe(1);
});

test('in the famine nothing grows, and only stored grain can be given away', () => {
  const run = start();
  pass(run, settings.goodYears);
  expect(run.state.sheaves).toHaveLength(0);
  Object.assign(run.state.joseph, GRANARY);
  run.step(press, 0.01);
  expect(run.state.carried).toBe(0);
  run.state.stock = 1;
  run.step(press, 0.01);
  expect(run.state.carried).toBe(1);
  Object.assign(run.state.joseph, run.state.families[0], { x: run.state.families[0].x });
  run.state.joseph.x = run.state.families[0].x = 200;
  run.step(press, 0.01);
  expect(run.state.fed).toBe(1);
});

test('seven good years, then seven years of famine', () => {
  expect(settings.goodYears).toBe(7);
  expect(YEARS).toBe(14);
});
