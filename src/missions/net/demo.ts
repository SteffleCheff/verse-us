import type { DemoBot } from '../../core/game.ts';
import { LANES, offBeat, ready, type NetState } from './logic.ts';

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<NetState> = (state) => {
  const none = { x: 0 as const, y: 0 as const, a: false, b: false };
  const { boat } = state;
  if (state.phase === 'cast') {
    const away = state.shoal - state.aim;
    return Math.abs(away) < 25 ? { ...none, a: true } : { ...none, x: away > 0 ? 1 : -1 };
  }
  if (state.phase === 'sinking') return none;
  const onBeat = offBeat(state) < 0.06;
  const rock = state.rocks.find(({ x, y, hit }) => !hit && x > boat.x - 70 && x < boat.x + 260 && Math.abs(y - boat.y) < 44);
  const y = state.phase !== 'row' || !rock ? 0 : rock.y - LANES.top < 60 ? 1 : LANES.bottom - rock.y < 60 ? -1 : boat.y > rock.y ? 1 : -1;
  return { ...none, y, a: onBeat && !ready(state), b: onBeat && ready(state) };
};
