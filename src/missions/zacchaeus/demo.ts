import { tap, type DemoBot } from '../../core/game.ts';
import { canClimb, leavesOf, type ZacchaeusState } from './logic.ts';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<ZacchaeusState> = (state) => {
  const none = { x: 0 as const, y: 0 as const, a: false, b: false };
  const { climber, tree, jump, phase } = state;
  const { row, x } = climber;
  if (jump) return none;
  if (phase === 'look') return { ...none, b: tap(state, true) };
  if (canClimb(state, row, x)) return { ...none, a: tap(state, true) };
  const way = tree[row + 1].twig > x ? 1 : -1;
  const leaves = tree[row].branches.some((branch) => {
    const leaf = leavesOf(branch);
    return leaf !== null && Math.abs(leaf - x) < 50 && (leaf - x) * way > 0;
  });
  return leaves ? { ...none, b: tap(state, true) } : { ...none, x: way };
};
