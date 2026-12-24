import { expect, test } from 'vitest';
import { Run } from './game.ts';
import { Edges } from './input.ts';
import { allMissions, botOf, logicOf } from './missions.ts';
import { soundNames } from './audio.ts';

const STEP = 1 / 60;
const playable = allMissions.filter((mission) => mission.status === 'playable');

function play(id: string, seed: number, demo: boolean, limit: number) {
  const mission = playable.find((one) => one.id === id)!;
  const run = new Run(logicOf(id), mission.difficulty, seed, demo);
  const edges = new Edges();
  const pressed = { move: false, a: false, b: false };
  let longestIdle = 0;
  while (!run.finished && run.state.time < limit) {
    const stick = botOf(id)(run.state, demo);
    pressed.move ||= stick.x !== 0 || stick.y !== 0;
    pressed.a ||= stick.a;
    pressed.b ||= stick.b;
    run.step(edges.next(stick), STEP);
    longestIdle = Math.max(longestIdle, run.state.idle);
    for (const event of run.state.events) if (event.sound) expect(soundNames).toContain(event.sound);
  }
  return { state: run.state, finished: run.finished, pressed, longestIdle };
}

test.each(playable.map((mission) => mission.id))('the bot plays %s from start to finish', (id) => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const { state, finished } = play(id, seed, false, 300);
    expect(finished, `seed ${seed}: still playing after ${state.time.toFixed(0)} s, score ${state.score}`).toBe(true);
    expect(state.stars).toBeGreaterThanOrEqual(2);
    expect(state.time, 'too short').toBeGreaterThan(20);
    expect(state.time, 'too long').toBeLessThan(210);
  }
});

test.each(playable.map((mission) => mission.id))('the demo of %s shows stick and both buttons, not the ending', (id) => {
  const { state, pressed } = play(id, 7, true, 22);
  expect(pressed).toEqual({ move: true, a: true, b: true });
  expect(state.done).toBe(false);
});
