import { expect, test } from 'vitest';
import { Patient } from './input.ts';

test('a press that comes too early is remembered', () => {
  const patient = new Patient(0.5);
  expect(patient.ready(true, 0.1)).toBe(false);
  expect(patient.ready(false, 0.3)).toBe(false);
  expect(patient.ready(false, 0.2)).toBe(true);
});
