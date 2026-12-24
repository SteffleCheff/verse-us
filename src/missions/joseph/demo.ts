import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { GRANARY, isGood, waiting, type JosephState } from './logic.ts';
import settings from './settings.json';

/** Stores grain in the good years and shares it out in the years of famine. */
export const bot: DemoBot<JosephState> = (state) => {
  const { joseph, carried, sheaves, stock, servant } = state;
  const b = tap(state, servant.phase === 'waiting' && (isGood(state) ? sheaves.length > 2 : waiting(state).length > 1 && stock > 0) && state.clock > 1);
  const go = (goal: { x: number; y: number }, reach: number) => ({ ...toward(joseph, goal, 14), a: tap(state, distance(joseph, goal) < reach), b });
  const goal = nearest(joseph, isGood(state) ? sheaves : waiting(state));
  const toGranary = isGood(state) ? carried === settings.carry || !goal : carried === 0;
  if (toGranary) return go({ x: GRANARY.x - 50, y: GRANARY.y + 20 }, 30);
  return goal ? go(goal, 40) : { x: 0, y: 0, a: false, b };
};
