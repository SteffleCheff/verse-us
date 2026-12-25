import { nearest, tap, type DemoBot } from '../../core/game.ts';
import type { PaulusState } from './logic.ts';

/** Leans against the tilt, steers around things and holds on in wind and waves. */
export const bot: DemoBot<PaulusState> = (state) => {
  const { plank, obstacles, waves, gust, phase } = state;
  if (phase === 'climbing') return { x: 0, y: 0, a: tap(state, true), b: false };
  if (phase === 'ashore') return { x: 0, y: 0, a: false, b: false };
  const lean = plank.tilt + plank.spin * 0.45;
  const ahead = nearest(plank, obstacles.filter((thing) => !thing.hit && thing.x > plank.x - 95 && thing.x < plank.x + 330 && Math.abs(thing.y - plank.y) < 46));
  const wave = waves.some((one) => !one.passed && one.x - plank.x < 70);
  const hold = wave || Boolean(gust && gust.warn < 0.2);
  const away = !ahead ? 0 : ahead.y > 430 ? -1 : ahead.y < 330 ? 1 : ahead.y > plank.y ? -1 : 1;
  return { x: Math.abs(lean) < 4 ? 0 : lean > 0 ? -1 : 1, y: away, a: !hold && Math.abs(lean) < 10 && Math.floor(state.time * 2.2) % 2 === 0, b: hold };
};
