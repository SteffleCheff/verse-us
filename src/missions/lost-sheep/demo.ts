import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { HOME, type SheepState } from './logic.ts';
import settings from './settings.json';

/** Looks behind three places, calls now and then, then follows the answer of the sheep. */
export const bot: DemoBot<SheepState> = (state, demo) => {
  const { shepherd } = state;
  if (state.carrying) return { ...toward(shepherd, HOME, 20), a: false, b: false };
  const closed = state.places.filter((place) => !place.opened && (demo ? place !== state.hiding : true));
  const goal = state.surprises < 3 ? nearest(shepherd, closed)! : demo ? closed.at(-1)! : state.hiding;
  const there = distance(shepherd, goal) < settings.reach - 12;
  const calling = state.time % 7 > 2.4 && state.time % 7 < 2.8;
  return { ...(there || calling ? { x: 0, y: 0 } : toward(shepherd, goal, 10)), a: tap(state, there && !(demo && state.surprises >= 3)), b: calling };
};
