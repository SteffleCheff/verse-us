import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { RAMP, type NoahState } from './logic.ts';
import settings from './settings.json';

/** Goes to the nearest waiting group, leads it to the ramp, and calls animals that stop. */
export const bot: DemoBot<NoahState> = (state) => {
  const { noah, groups } = state;
  const leading = groups.find((group) => group.phase === 'following');
  if (leading?.animals.some((animal) => animal.nibbling)) return { x: 0, y: 0, a: false, b: tap(state, state.time % 3 > 1.2) };
  if (leading) return { ...toward(noah, RAMP), a: false, b: false };
  const waiting = nearest(noah, groups.filter((group) => group.phase === 'waiting').map((group) => group.spot));
  if (!waiting) return { x: 0, y: 0, a: false, b: false };
  const there = distance(noah, waiting) < settings.reach - 14;
  return { ...(there ? { x: 0, y: 0 } : toward(noah, waiting)), a: tap(state, there), b: false };
};
