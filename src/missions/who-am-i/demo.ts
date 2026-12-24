import { tap, toward, type DemoBot } from '../../core/game.ts';
import { DOORS, type WhoState } from './logic.ts';

/** Asks for a second clue, walks to the right door and knocks. */
export const bot: DemoBot<WhoState> = (state) => {
  const { child, clues, open } = state;
  const still = { x: 0, y: 0, a: false, b: false } as const;
  if (open) return still;
  if (clues < 2) return { ...still, b: state.idle > 1.6 && tap(state, true) };
  if (state.idle < 3.2) return still;
  const { x } = toward({ x: child.x, y: 0 }, { x: DOORS[state.houses.indexOf(state.answer)], y: 0 }, 14);
  return { ...still, x, a: tap(state, x === 0) };
};
