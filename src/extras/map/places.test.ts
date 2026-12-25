import { expect, test } from 'vitest';
import { scripture, textsOf } from '../../core/i18n.ts';
import { allMissions } from '../../core/missions.ts';
import data from './places.json';

const kilometres = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
  Math.hypot((a.lat - b.lat) * 111, (a.lon - b.lon) * 111 * Math.cos((a.lat * Math.PI) / 180));

test('every place belongs to a game, is on its map and has a name and a scripture', () => {
  for (const [id, place] of Object.entries(data.places)) {
    const map = data.maps[place.map as 'near' | 'wide'];
    expect(allMissions.map((mission) => mission.id)).toContain(id);
    expect((place.lon - map.west) * map.perLon).toBeGreaterThan(10);
    expect((place.lon - map.west) * map.perLon).toBeLessThan(470);
    expect((map.north - place.lat) * map.perLat).toBeGreaterThan(30);
    expect((map.north - place.lat) * map.perLat).toBeLessThan(260);
    expect(textsOf('map', 'de')[place.name]).toBeTruthy();
    expect(scripture(place.scripture)).toMatch(/\d+:\d+/);
  }
});

test('towns are as far from each other as in "Insight on the Scriptures"', () => {
  const { jericho, ruth, nehemiah } = data.places;
  expect(Math.abs(kilometres(jericho, nehemiah) - 22)).toBeLessThan(3);
  expect(Math.abs(kilometres(ruth, nehemiah) - 9)).toBeLessThan(2);
});
