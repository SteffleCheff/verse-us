import { expect, test } from 'vitest';
import { Run } from '../../core/game.ts';
import { NO_INPUT } from '../../core/input.ts';
import { TRUNK, branchAt, canClimb, logic, type Branch, type Row } from './logic.ts';
import settings from './settings.json';

const branch = (change: Partial<Branch> = {}): Branch => ({ side: 1, length: 250, thin: false, leaves: null, ...change });
const row = (twig: number, change: Partial<Branch> = {}): Row => ({ twig: TRUNK + twig, branches: [branch(change)] });
const start = (...rows: Row[]) => {
  const run = new Run(logic, 'medium', 1);
  run.state.story = null;
  run.state.tree = [{ twig: TRUNK, branches: [] }, ...rows];
  return run;
};

test('every twig hangs over wood on which he can stand', () => {
  for (let seed = 0; seed < 50; seed++) {
    const { tree } = new Run(logic, 'medium', seed).state;
    for (let i = 1; i < settings.rows; i++) {
      expect(branchAt(tree, i, tree[i].twig)).toBeDefined();
      expect(branchAt(tree, i, tree[i + 1].twig)).toBeDefined();
    }
  }
});

test('he climbs only at the twig', () => {
  const run = start(row(200));
  expect(canClimb(run.state, 0, TRUNK + 210)).toBe(true);
  expect(canClimb(run.state, 0, TRUNK + 120)).toBe(false);
});

test('leaves stop him until they are pushed aside', () => {
  const run = start(row(80, { leaves: 150 }), row(240));
  Object.assign(run.state.climber, { row: 1, x: TRUNK + 80 });
  for (let i = 0; i < 40; i++) run.step({ ...NO_INPUT, x: 1 }, 0.05);
  expect(run.state.climber.x).toBeLessThan(TRUNK + 150);
  run.step({ ...NO_INPUT, b: true, bHit: true }, 0.05);
  for (let i = 0; i < 40; i++) run.step({ ...NO_INPUT, x: 1 }, 0.05);
  expect(run.state.climber.x).toBe(TRUNK + 250);
});

test('a thin branch bends, and he lands one row below', () => {
  const run = start(row(100), row(150, { thin: true }), row(200));
  Object.assign(run.state.climber, { row: 2, x: TRUNK + 150 });
  for (let i = 0; i < (settings.thinSeconds + 1) * 20; i++) run.step(NO_INPUT, 0.05);
  expect(run.state.climber.row).toBe(1);
});
