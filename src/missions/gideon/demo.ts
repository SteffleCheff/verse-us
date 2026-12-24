import { tap, type DemoBot } from '../../core/game.ts';
import type { GideonState } from './logic.ts';

/** Goes to each man, watches, then decides. In the demo the third answer is wrong once. */
export const bot: DemoBot<GideonState> = (state, demo) => {
  const { man, gideon } = state;
  const away = man.spot - 70 - gideon.x;
  const x = Math.abs(away) < 10 ? 0 : away > 0 ? 1 : -1;
  const ready = man.phase === 'drinking' && x === 0 && man.time > man.hesitation + 1.4;
  const says = demo && state.number === 2 ? !man.laps : man.laps;
  return { x, y: 0, a: tap(state, ready && says), b: tap(state, ready && !says) };
};
