import { distance, tap, toward, type DemoBot } from '../../core/game.ts';
import { HOME, POUR, type OilState } from './logic.ts';
import settings from './settings.json';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<OilState> = (state) => {
  const { child, jars } = state;
  const none = { x: 0 as const, y: 0 as const, a: false, b: false };
  const beside = { x: POUR.x - 46, y: POUR.y + 14 };
  const mine = jars.find(({ at }) => at === 'child');
  const atMother = jars.find(({ at }) => at === 'mother');
  if (mine) {
    const goal = mine.full ? { x: HOME[4].x, y: 420 } : beside;
    const there = distance(child, goal) < 14;
    return { ...none, ...(there ? { x: 0, y: 0 } : toward(child, goal)), a: tap(state, there) };
  }
  if (atMother && !atMother.full) {
    // The third jar runs over a little: that is harmless.
    const until = jars.indexOf(atMother) === 2 ? settings.drip : 0.98;
    return { ...none, a: distance(child, beside) < 20 && atMother.level < until };
  }
  const brotherIsFree = !jars.some(({ at }) => at === 'brother');
  // Every second jar the child carries itself.
  if (atMother) return jars.indexOf(atMother) % 2 === 0 && brotherIsFree ? { ...none, b: tap(state, true) } : { ...none, a: tap(state, true) };
  const next = jars.find(({ at }) => at === 'waiting');
  if (!next) return none;
  const there = distance(child, next) < 30;
  return { ...none, ...(there ? { x: 0, y: 0 } : toward(child, next)), a: tap(state, there) };
};
