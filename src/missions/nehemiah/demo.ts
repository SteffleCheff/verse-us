import { tap, toward, type DemoBot } from '../../core/game.ts';
import { CARTS, atCart, openPart, partX, type NehemiaState } from './logic.ts';
import settings from './settings.json';

/** Brings stones to the wall and blows the horn where enemies come. */
export const bot: DemoBot<NehemiaState> = (state) => {
  const { nehemiah, carried, enemies, guard } = state;
  const to = (x: number, a: boolean, b = false) => ({ x: toward({ x: nehemiah.x, y: 0 }, { x, y: 0 }, 16).x, y: 0 as const, a: tap(state, a), b: tap(state, b) });
  if (enemies && !guard) return to(partX(enemies.part), false, Math.abs(partX(enemies.part) - nehemiah.x) < 40);
  if (carried === 0 || (carried < settings.carry && atCart(nehemiah.x))) {
    const cart = CARTS.reduce((best, x) => (Math.abs(x - nehemiah.x) < Math.abs(best - nehemiah.x) ? x : best));
    return to(cart, atCart(nehemiah.x));
  }
  const goal = partX(openPart(state));
  return to(goal, Math.abs(goal - nehemiah.x) < 30);
};
