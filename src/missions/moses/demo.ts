import { tap, type DemoBot } from '../../core/game.ts';
import { PLACES, isHidden, type MosesState } from './logic.ts';

/** Waits until someone has just turned away, then runs to the next reeds. */
export const bot: DemoBot<MosesState> = (state) => {
  const { sister, place, looked, watchers } = state;
  const still = { x: 0, y: 0, a: false, b: false } as const;
  if (state.arrival !== null || state.looking > 0 || state.back !== null) return still;
  if (!looked) return Math.abs(sister.x - PLACES[place]) > 8 ? { ...still, x: sister.x < PLACES[place] ? 1 : -1 } : { ...still, b: tap(state, true) };
  const goal = PLACES[place + 1];
  const middle = (PLACES[place] + goal) / 2;
  // Danger is whoever stands above the gap or is about to arrive there.
  const danger = watchers.some((watcher) => Math.abs(watcher.x - middle) < 62 && !(watcher.mode === 'walking' && Math.sign(watcher.x - middle) === watcher.facing));
  if (danger && isHidden(sister.x)) return still;
  return { ...still, x: 1, a: !isHidden(sister.x) };
};
