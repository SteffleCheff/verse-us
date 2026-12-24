import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { TENT, need, type MannaState } from './logic.ts';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<MannaState> = (state, demo) => {
  const { child, patches, basket } = state;
  const none = { x: 0 as const, y: 0 as const, a: false, b: false };
  const missing = need(state) - basket;
  if (state.night > 0) return none;
  if (missing < 0) return { ...none, b: tap(state, true) };
  if (missing === 0) {
    const there = distance(child, TENT) < 70;
    return { ...none, ...(there ? { x: 0, y: 0 } : toward(child, TENT)), a: tap(state, there) };
  }
  // The demo takes too much once and puts it back. Otherwise the bot looks for what fits.
  const careless = demo && state.day === 0;
  const fitting = careless ? patches : patches.filter(({ size }) => size <= missing);
  const patch = nearest(child, fitting.length ? fitting : patches);
  if (!patch) return none;
  const there = distance(child, patch) < 30;
  return { ...none, ...(there ? { x: 0, y: 0 } : toward(child, patch)), a: tap(state, there) };
};
