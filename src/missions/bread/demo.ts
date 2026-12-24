import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { PLACES, STORE, type BreadState } from './logic.ts';
import settings from './settings.json';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<BreadState> = (state) => {
  const { helper, food, groups, baskets, carried } = state;
  const go = (goal: { x: number; y: number }, near: number) => {
    const there = distance(helper, goal) < near;
    return { ...(there ? { x: 0 as const, y: 0 as const } : toward(helper, goal)), a: tap(state, there), b: false };
  };
  if (state.phase === 'collect') {
    const basket = carried < settings.carry ? nearest(helper, baskets) : undefined;
    return basket ? go(basket, 34) : go(STORE, 90);
  }
  // It calls once at the beginning, to see who is hungry.
  if (state.time < 1) return { x: 0, y: 0, a: false, b: tap(state, state.time > 0.5) };
  const group = groups.find(({ wish }) => wish && (!food || wish === food));
  if (!group) return { x: 0, y: 0, a: false, b: false };
  return food ? go(group, 60) : go(PLACES[group.wish!], 50);
};
