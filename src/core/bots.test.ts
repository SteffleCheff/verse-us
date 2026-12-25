import { expect, test } from 'vitest';
import { needsFriend, Run, seededRandom } from './game.ts';
import { Edges } from './input.ts';
import { allMissions, botOf, logicOf } from './missions.ts';
import { soundNames } from './audio.ts';

const STEP = 1 / 60;
const playable = allMissions.filter((mission) => mission.status === 'playable');

function play(id: string, seed: number, demo: boolean, limit: number, step = STEP) {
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
    run.step(edges.next(stick), step);
    longestIdle = Math.max(longestIdle, run.state.idle);
    for (const event of run.state.events) if (event.sound) expect(soundNames).toContain(event.sound);
  }
  return { state: run.state, finished: run.finished, pressed, longestIdle };
}

test.each(playable.map((mission) => mission.id))('the bot plays %s from start to finish', (id) => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const { state, finished } = play(id, seed, false, 300);
    expect(finished, `seed ${seed}: still playing after ${state.time.toFixed(0)} s, score ${state.score}`).toBe(true);
    expect(state.done).toBe(true);
    expect(state.stars).toBeGreaterThanOrEqual(2);
    expect(state.time, 'too short').toBeGreaterThan(20);
    expect(state.time, 'too long').toBeLessThan(210);
  }
});

test.each(playable.map((mission) => mission.id))('%s runs the same on a screen with 120 pictures a second', (id) => {
  const { state, finished } = play(id, 1, false, 300, 1 / 120);
  expect(finished, `still playing after ${state.time.toFixed(0)} s`).toBe(true);
  expect(state.stars).toBeGreaterThanOrEqual(2);
});

test.each(playable.map((mission) => mission.id))('the demo of %s shows stick and both buttons, not the ending', (id) => {
  const { state, pressed } = play(id, 7, true, 22);
  expect(pressed).toEqual({ move: true, a: true, b: true });
  expect(state.done).toBe(false);
});

/** Players who are stuck: they do nothing, only press buttons, only walk, or do anything at all. */
const lost = {
  nothing: () => ({ x: 0, y: 0, a: false, b: false }),
  buttons: (r: () => number) => ({ x: 0, y: 0, a: r() < 0.5, b: r() < 0.3 }),
  walking: (r: () => number) => ({ x: Math.floor(r() * 3) - 1, y: Math.floor(r() * 3) - 1, a: false, b: false }),
  random: (r: () => number) => ({ x: Math.floor(r() * 3) - 1, y: Math.floor(r() * 3) - 1, a: r() < 0.4, b: r() < 0.25 }),
};

test.each(playable.map((mission) => mission.id))('%s always ends, also for a player who is lost', (id) => {
  for (const [kind, player] of Object.entries(lost)) {
    for (const seed of [1, 2]) {
      const run = new Run(logicOf(id), playable.find((one) => one.id === id)!.difficulty, seed);
      const random = seededRandom(seed + 9);
      const edges = new Edges();
      let [stick, hold, before] = [player(random), 0, 0];
      while (!run.finished && run.state.time < 400) {
        if ((hold -= STEP) <= 0) [stick, hold] = [player(random), 0.15 + random() * 0.6];
        run.step(edges.next(needsFriend(run.state, kind === 'nothing' ? run.state.time : 0) ? botOf(id)(run.state, false) : (stick as never)), STEP);
        expect(run.progress).toBeGreaterThanOrEqual(before);
        before = run.progress;
      }
      if (process.env.SHOW) console.log(`END ${id} ${kind} ${run.state.time.toFixed(0)}`);
      expect(run.finished, `${kind}, seed ${seed}: not finished after ${run.state.time.toFixed(0)} s`).toBe(true);
      expect(run.state.time, `${kind}, seed ${seed}`).toBeLessThan(400);
      // Only hard games can be lost.
      if (run.state.lost) expect(playable.find((one) => one.id === id)!.difficulty).toBe('schwer');
      else expect(run.progress).toBe(1);
    }
  }
});
