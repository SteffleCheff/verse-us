import { clamp, distance, emit, nearest, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

/** Everything that can change during the game. */
export interface State extends BaseState {
  hero: { x: number; y: number; facing: number; moving: boolean };
  things: { x: number; y: number }[];
  collected: number;
}

const somewhere = (random: () => number) => ({ x: 80 + random() * 800, y: 200 + random() * 230 });

export const logic: Logic<State> = {
  /** For the bar at the bottom of the screen: from 0 to 1. */
  progress: (state) => state.collected / settings.stars,

  /** The beginning. In the demo there is no story text. */
  create(base, demo) {
    const state: State = {
      ...base,
      hero: { x: 480, y: 320, facing: 1, moving: false },
      things: [somewhere(base.random), somewhere(base.random)],
      collected: 0,
    };
    if (!demo) tell(state, 'intro');
    return state;
  },

  /** Runs 60 times per second. */
  step(state, input, seconds) {
    const { hero } = state;
    hero.moving = input.x !== 0 || input.y !== 0;
    if (input.x) hero.facing = input.x;
    walk(hero, input, settings.speed * seconds);
    hero.x = clamp(hero.x, 40, 920);
    hero.y = clamp(hero.y, 180, 450);

    const thing = nearest(hero, state.things);
    const near = thing && distance(hero, thing) < settings.reach;
    state.hint = near ? { key: 'hint.pick', button: 'a' } : null;

    if (input.bHit) emit(state, { sound: 'bird', x: hero.x, y: hero.y - 60, effect: 'heart' });
    if (!input.aHit || !near) return;
    state.things = state.things.filter((other) => other !== thing);
    state.things.push(somewhere(state.random));
    state.collected++;
    state.score += settings.points;
    state.idle = 0;
    emit(state, { sound: 'collect', x: thing.x, y: thing.y, effect: 'sparkle', text: `+${settings.points}` });
    if (state.collected < settings.stars) return;
    state.stars = 3;
    state.done = true;
    tell(state, 'ending');
  },
};
