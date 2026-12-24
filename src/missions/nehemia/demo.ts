import { nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import { CART, matches, type NehemiaState } from './logic.ts';

/** Fetches a stone, turns it on the way and puts it into its gap. */
export const bot: DemoBot<NehemiaState> = (state) => {
  const { builder, stone, gaps, horn } = state;
  const to = (x: number) => ({ x: toward({ x: builder.x, y: 0 }, { x, y: 0 }, 16).x, y: 0 }) as const;
  if (horn !== null) return { ...to(horn), a: false, b: false };
  if (!stone) return { x: 0, y: 0, a: false, b: false };
  if (!stone.carried) return { ...to(CART), a: tap(state, Math.abs(builder.x - CART) < 40), b: false };
  const here = { x: builder.x, y: 0 };
  const goal = nearest(here, gaps.filter((gap) => !gap.filled && gap.shape === stone.shape))!;
  const near = Math.abs(goal.x - builder.x) < 20;
  return { ...to(goal.x), a: tap(state, near && matches(goal, stone)), b: tap(state, near && !matches(goal, stone)) };
};
