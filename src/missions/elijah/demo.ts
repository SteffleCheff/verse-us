import { tap, type DemoBot } from '../../core/game.ts';
import { RUNNER_X, type EliaState } from './logic.ts';

/** Jumps and ducks in time. In the demo it misses one stone, to show that nothing bad happens. */
export const bot: DemoBot<EliaState> = (state, demo) => {
  const next = state.obstacles.find((obstacle) => !obstacle.passed);
  const seconds = next ? (next.x - RUNNER_X) / state.speed : 9;
  if (demo && state.mistakes === 0 && next?.kind === 'rock') return { x: 0, y: 0, a: false, b: false };
  const duck = next?.kind === 'branch' && seconds < 0.45;
  const jump = next !== undefined && next.kind !== 'branch' && seconds < 0.3 && seconds > 0;
  return { x: 0, y: duck && state.time % 20 > 10 ? 1 : 0, a: tap(state, jump), b: Boolean(duck) && state.time % 20 <= 10 };
};
