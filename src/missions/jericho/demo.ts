import type { Axis } from '../../core/input.ts';
import type { DemoBot } from '../../core/game.ts';
import { TURNS, type JerichoState } from './logic.ts';

/** Presses exactly on the beat, stays silent, and shouts only after the signal. */
export const bot: DemoBot<JerichoState> = (state) => {
  const still = { x: 0 as Axis, y: 0 as Axis, a: false, b: false };
  if (state.phase === 'shouting') return { ...still, b: true };
  if (state.phase !== 'marching') return still;
  const next = state.signs.find((sign) => sign.result === 'open');
  if (!next || next.kind === 'quiet' || Math.abs(next.at - state.clock) > 0.03) return still;
  return next.kind === 'step' ? { ...still, a: true } : { ...still, x: TURNS[next.turn].x as Axis, y: TURNS[next.turn].y as Axis };
};
