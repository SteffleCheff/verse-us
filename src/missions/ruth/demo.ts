import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { JARS, type RuthState } from './logic.ts';
import settings from './settings.json';

/** Picks three ears, reaches for a bundle once, drinks, then goes on picking until the basket is full. */
export const bot: DemoBot<RuthState> = (state, demo) => {
  const { ruth } = state;
  if (demo && state.basket >= 3 && !state.triedBundle) {
    const bundle = state.bundles[0];
    const there = distance(ruth, bundle) < settings.reach - 6;
    return { ...(there ? { x: 0, y: 0 } : toward(ruth, bundle)), a: tap(state, there), b: false };
  }
  if (demo && state.basket >= 3 && ruth.quick === 0) {
    const there = distance(ruth, JARS) < 70;
    return { ...(there ? { x: 0, y: 0 } : toward(ruth, JARS)), a: false, b: tap(state, there) };
  }
  const ear = nearest(ruth, state.ears);
  if (!ear) return { x: 0, y: 0, a: false, b: false };
  const there = distance(ruth, ear) < settings.reach - 8;
  return { ...(there ? { x: 0, y: 0 } : toward(ruth, ear)), a: tap(state, there), b: false };
};
