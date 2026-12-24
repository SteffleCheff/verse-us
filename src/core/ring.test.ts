import { expect, test } from 'vitest';
import { Ring, pose } from './ring.ts';

const settle = (ring: Ring) => {
  for (let i = 0; i < 200; i++) ring.update(0, 1 / 60);
};

test.each([3, 4, 13])('wraps around in both directions with %i cards', (size) => {
  const ring = new Ring(size, 0);
  ring.update(-1, 1 / 60);
  settle(ring);
  expect(ring.selected).toBe(size - 1);
  ring.update(1, 1 / 60);
  settle(ring);
  expect(ring.selected).toBe(0);
  expect(ring.offset(1)).toBeCloseTo(1);
  expect(ring.offset(size - 1)).toBeCloseTo(-1);
});

test('remembers pushes during a turn', () => {
  const ring = new Ring(13, 5);
  for (let i = 0; i < 4; i++) {
    ring.update(1, 1 / 60);
    ring.update(0, 1 / 60);
  }
  settle(ring);
  expect(ring.selected).toBe(9);
});

test('holding the stick turns about every 0.4 seconds', () => {
  const ring = new Ring(13, 0);
  for (let i = 0; i < 60 * 2; i++) ring.update(1, 1 / 60);
  settle(ring);
  expect(ring.selected).toBeGreaterThanOrEqual(5);
  expect(ring.selected).toBeLessThanOrEqual(6);
});

test('the middle card is the biggest and brightest', () => {
  expect(pose(0)).toMatchObject({ x: 480, scale: 1, shade: 0, visible: true });
  expect(pose(1).x).toBe(800);
  expect(pose(-1).x).toBe(160);
  expect(pose(3).visible).toBe(false);
});
