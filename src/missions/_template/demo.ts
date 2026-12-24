import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import type { State } from './logic.ts';
import settings from './settings.json';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<State> = (state, demo) => {
  const thing = nearest(state.hero, state.things)!;
  const there = distance(state.hero, thing) < settings.reach - 8;
  return {
    ...(there ? { x: 0, y: 0 } : toward(state.hero, thing)),
    a: tap(state, there),
    // The demo also shows the second button once.
    b: demo && state.time > 8 && state.time < 8.3,
  };
};
