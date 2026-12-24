import { nearest, tap, toward, type DemoBot } from '../../core/game.ts';
import type { Stick } from '../../core/input.ts';
import { STAND, type CreationState } from './logic.ts';

/** Takes the right piece to the stand. The demo first takes a wrong one and lets it go. */
export const bot: DemoBot<CreationState> = (state, demo) => {
  const { child, held, pieces, days } = state;
  const still: Stick = { x: 0, y: 0, a: false, b: false };
  if (state.greeting > 0) {
    const friend = nearest(child, state.animals.filter((animal) => !animal.greeted));
    if (!friend) return still;
    const way = toward(child, friend, 40);
    const there = way.x === 0 && way.y === 0;
    return { ...way, a: tap(state, there), b: tap(state, !there && state.greeting > 22) };
  }
  if (state.growing !== null) return still;
  const testing = demo && days === 0 && state.time < 3.5;
  if (held && held.day !== days) return testing ? { ...still, x: toward(child, { x: STAND, y: 0 }, 60).x } : { ...still, b: tap(state, true) };
  const wanted = pieces.find((piece) => (testing ? piece.day !== days : piece.day === days))!;
  const { x } = toward(child, { x: held ? STAND : wanted.x, y: 0 }, 14);
  return { x, y: 0, a: tap(state, x === 0), b: false };
};
