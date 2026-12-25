import { expect, test } from 'vitest';
import { clean } from './storage.ts';

test('good data stays as it is', () => {
  const data = { language: 'it', lastMission: 'noah', voice: true, volume: 0.4, hidden: ['net'], scores: { noah: [{ animal: 'lion', score: 90 }] }, bigText: true, slow: true };
  expect(clean(data)).toEqual(data);
});

test('damaged data never stops the game', () => {
  const good = clean({});
  for (const bad of [null, 7, 'x', [], { language: 'xx', lastMission: 3, voice: 'yes', volume: null, hidden: 'net', scores: [], bigText: 1, slow: null }, { volume: 40, scores: { noah: 'x' } }]) {
    expect(clean(bad)).toEqual(good);
  }
  expect(clean({ scores: { noah: [null, { animal: 'lion' }, { animal: 'frog', score: 3 }, { animal: 'lion', score: 9 }] } }).scores.noah).toEqual([{ animal: 'lion', score: 9 }, { animal: 'frog', score: 3 }]);
});

test('results saved under an old name stay', () => {
  const list = [{ animal: 'lion', score: 90 }];
  expect(clean({ lastMission: 'elia', hidden: ['paulus'], scores: { nehemia: list } })).toMatchObject({ lastMission: 'elijah', hidden: ['paul'], scores: { nehemiah: list } });
});
