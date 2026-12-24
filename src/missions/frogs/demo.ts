import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { PLACES, placeNear, type FrogsState } from './logic.ts';
import settings from './settings.json';

/** Runs to the frog that is nearest to its goal and sweeps it out. */
export const bot: DemoBot<FrogsState> = (state) => {
  const { servant, frogs } = state;
  const spot = (i: number) => ({ x: PLACES[i].x, y: PLACES[i].y + 26 });
  const active = frogs.filter((frog) => frog.mode !== 'leaving').map((frog) => ({ frog, ...(frog.mode === 'sitting' ? spot(frog.goal) : { x: frog.x, y: frog.y + 20 }) }));
  const place = placeNear(state);
  const free = place >= 0 && !state.cover && state.coverPause === 0 && !frogs.some((frog) => frog.mode === 'sitting' && frog.goal === place);
  const urgent = active.filter(({ frog }) => frog.mode === 'sitting' || distance(frog, PLACES[frog.goal]) < 240);
  const goal = nearest(servant, urgent.length ? urgent : active);
  if (!goal) return { ...toward(servant, spot(1), 14), a: false, b: tap(state, free) };
  const there = distance(servant, goal) < settings.sweepReach - 34;
  return { ...(there ? { x: 0, y: 0 } : toward(servant, goal, 10)), a: tap(state, there), b: tap(state, free) };
};
