import { expect, test } from 'vitest';
import switches from '../extras/config.json';
import { trackNames } from './audio.ts';
import { languages, scripture, textsOf } from './i18n.ts';
import { allMissions } from './missions.ts';

const code = import.meta.glob<string>(['../missions/*/*.ts', './**/*.ts', '../extras/**/*.ts', '!**/*.test.ts'], { eager: true, query: '?raw', import: 'default' });
const sourceOf = (id: string) => Object.entries(code).filter(([path]) => path.includes(`/missions/${id}/`)).map(([, source]) => source).join('\n');
const extras = Object.keys(import.meta.glob('../extras/*/text.de.json')).map((path) => path.split('/')[2]);
const isOn = (id: string) => (switches as Record<string, boolean>)[id] !== false;
const everyPlayable = ['title', 'subtitle', 'description', 'how', 'demo.stick', 'demo.a', 'demo.b'];

test('no two missions share a number', () => {
  const numbers = allMissions.map((mission) => mission.number);
  expect(new Set(numbers).size).toBe(numbers.length);
});

test('every group of the menu has five stories', () => {
  expect(['leicht', 'mittel', 'schwer'].map((group) => allMissions.filter(({ id, difficulty }) => isOn(id) && difficulty === group).length)).toEqual([5, 5, 5]);
});

test.each(allMissions)('$id has complete German texts, facts and music', (mission) => {
  const texts = textsOf(mission.id, 'de');
  const wanted = mission.status === 'playable' ? [...everyPlayable, ...(mission.difficulty === 'leicht' ? [] : ['tip']), ...(mission.difficulty === 'schwer' && isOn(mission.id) ? ['lost', 'lost.title'] : []), ...mission.facts.map((fact) => fact.textKey)] : ['title', 'subtitle', 'description'];
  const source = sourceOf(mission.id);
  for (const [, key] of source.matchAll(/(?:\bt\(|\btell\(state, |\bkey: )'([\w.-]+)'/g)) wanted.push(key);
  expect(wanted.filter((key) => !texts[key])).toEqual([]);
  if (mission.status === 'planned') return;
  expect(mission.facts.length).toBeGreaterThan(0);
  expect(mission.inventedForGameplay.length).toBeGreaterThan(0);
  mission.facts.forEach((fact) => expect(scripture(fact.scripture)).toMatch(/\d+:\d+/));
  if (mission.music) expect(trackNames).toContain(mission.music);
});

test('missions do not import from each other', () => {
  for (const [path, source] of Object.entries(code)) {
    if (path.includes('/missions/')) expect(source, path).not.toMatch(/from '\.\.\/(?!\.\.\/core\/)/);
  }
});

test('missing translations are listed', () => {
  const owners = ['core', ...extras, ...allMissions.filter((mission) => mission.status === 'playable').map((mission) => mission.id)];
  const missing: string[] = [];
  for (const owner of owners) {
    const german = textsOf(owner, 'de');
    for (const language of languages) {
      const other = textsOf(owner, language);
      const gaps = Object.keys(german).filter((key) => !(key in other));
      if (gaps.length) missing.push(`${owner} (${language}): ${gaps.length === Object.keys(german).length ? 'everything' : gaps.join(', ')}`);
      // The places for numbers must be the same in every language.
      for (const key of Object.keys(other)) {
        const slots = (text: unknown) => [...String(text).matchAll(/\{\w+\}/g)].map(String).sort();
        expect(slots(other[key]), `${owner} ${language} ${key}`).toEqual(slots(german[key]));
      }
    }
  }
  if (missing.length) console.warn(`Missing translations:\n  ${missing.join('\n  ')}`);
});
