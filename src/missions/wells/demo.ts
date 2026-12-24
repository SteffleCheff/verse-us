import { tap, type DemoBot } from '../../core/game.ts';
import { wayTo, type WellsState } from './logic.ts';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<WellsState> = (state, demo) => {
  const none = { x: 0 as const, y: 0 as const, a: false, b: false };
  const { digger, water, marks, phase } = state;
  if (phase !== 'dig' || digger.wait > 0) return none;
  const way = wayTo(state, digger, water);
  // It listens here and there on the grass, as a child would do it, and once more in the ground.
  const quiet = !marks.some(({ col, row }) => Math.abs(col - digger.col) + Math.abs(row - digger.row) < 3);
  if (quiet) return { ...none, b: tap(state, true) };
  const next = way?.[0];
  if (!next) return none;
  const [x, y] = [Math.sign(next.col - digger.col) as -1 | 0 | 1, Math.sign(next.row - digger.row) as -1 | 0 | 1];
  // The demo shows only one press at a time, slowly.
  return { x, y, a: tap(state, !demo || Math.floor(state.time * 2) % 2 === 0), b: false };
};
