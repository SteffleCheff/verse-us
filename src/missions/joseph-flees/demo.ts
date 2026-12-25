import type { DemoBot } from '../../core/game.ts';
import { cornerOf, type FleeState } from './logic.ts';

/** Runs in the light, jumps and ducks in time. */
export const bot: DemoBot<FleeState> = (state) => {
  const next = state.things.find((thing) => !thing.passed && thing.kind !== 'light');
  const seconds = next ? next.away / state.speed : 9;
  const corner = cornerOf(state);
  const free = next?.kind === 'jars' ? [0, -1, 1].map((step) => state.lane + step).concat(-state.lane).find((lane) => Math.abs(lane) <= 1 && !next.lanes.includes(lane))! : state.lane;
  const light = state.things.find((thing) => thing.kind === 'light' && !thing.passed);
  // Lets go of the stick between two steps.
  const goal = seconds < 0.9 ? free : (light?.lanes[0] ?? state.lane);
  const x = corner && seconds < 0.7 ? corner.side : state.stickBefore === 0 ? Math.sign(goal - state.lane) : 0;
  return { x: x as -1 | 0 | 1, y: 0, a: next?.kind === 'bench' && seconds < 0.25, b: next?.kind === 'cloth' && seconds < 0.3 };
};
