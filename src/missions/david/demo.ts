import { distance, nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { PASTURE, type DavidState } from './logic.ts';
import settings from './settings.json';

/** First a sheep that is in danger, then the strays, then back to the pasture. */
export const bot: DemoBot<DavidState> = (state) => {
  const { david, raider, sheep } = state;
  if (raider?.phase === 'carrying') {
    const there = distance(david, raider) < settings.reach - 14;
    return { ...(there ? { x: 0, y: 0 } : toward(david, raider)), a: tap(state, there), b: false };
  }
  const led = sheep.filter((one) => one.mood === 'following');
  if (led.length > 0) return { ...toward(david, PASTURE, 12), a: false, b: false };
  const stray = nearest(david, sheep.filter((one) => one.mood === 'straying' && Math.abs(one.x - PASTURE.x) > 215));
  if (!stray) return { ...toward(david, PASTURE, 30), a: false, b: false };
  const there = distance(david, stray) < settings.callReach - 60;
  return { ...(there ? { x: 0, y: 0 } : toward(david, stray)), a: false, b: tap(state, there) };
};
