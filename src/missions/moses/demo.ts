import { distance, tap, toward, type DemoBot } from '../../core/game.ts';
import { HOME, PRINCESS, blocked, type MosesState } from './logic.ts';

/** Always finds a way to see the basket: over the reeds, past the people, and it claps the animals away. */
export const bot: DemoBot<MosesState> = (state) => {
  const { phase, sister, blocker } = state;
  const still = { x: 0, y: 0, a: false, b: false } as const;
  if (phase === 'found') return still;
  if (phase === 'watch') {
    if (!blocker || !blocked(state)) return { ...still, a: state.tiptoe && blocker?.kind === 'reeds' };
    if (blocker.kind === 'reeds') return { ...still, a: true };
    if (blocker.kind !== 'person') return { ...still, b: tap(state, blocker.mode === 'standing') };
    return { ...still, x: sister.x < 480 ? 1 : -1 };
  }
  const goal = phase === 'fetch' ? HOME : PRINCESS;
  const there = distance(sister, goal) < 60;
  return { ...(there ? still : toward(sister, goal)), a: tap(state, there), b: false };
};
