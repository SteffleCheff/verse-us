import { clamp, emit, mistake, nearest, tell, waitPoints, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export const CARTS = [70, 890];
export const PARTS = 6;
export const WIDE = 112;
export const partX = (part: number) => 480 + (part - (PARTS - 1) / 2) * WIDE;
export const ALL = PARTS * settings.layers;

export interface NehemiaState extends BaseState {
  nehemiah: { x: number; facing: number; moving: boolean };
  carried: number;
  /** How many layers of stone each part of the wall has. */
  wall: number[];
  placed: number;
  day: number;
  /** Enemies come to a low part of the wall and stay until people stand guard there. */
  enemies: { part: number; waited: number } | null;
  visits: number;
  /** The horn has called everybody to this place. */
  guard: { x: number; left: number; helped: boolean } | null;
  workClock: number;
}

export const logic: Logic<NehemiaState> = {
  progress: (state) => state.placed / ALL,

  create(base, demo) {
    const state: NehemiaState = {
      ...base,
      nehemiah: { x: 300, facing: -1, moving: false },
      carried: 0,
      wall: Array(PARTS).fill(0),
      placed: 0,
      day: 0,
      enemies: null,
      visits: 0,
      guard: null,
      workClock: 0,
    };
    if (!demo) tell(state, 'intro', 11);
    return state;
  },

  step(state, input, seconds) {
    const { nehemiah, enemies } = state;
    nehemiah.moving = input.x !== 0;
    if (input.x) nehemiah.facing = input.x;
    nehemiah.x = clamp(nehemiah.x + input.x * settings.speed * seconds, 40, 920);
    if (enemies && !state.guard?.helped) enemies.waited += seconds;
    if (enemies && enemies.waited > settings.comeSeconds) {
      // Nobody came in time. They stay, and the time starts again.
      enemies.waited = 0;
      mistake(state);
      emit(state, { sound: 'no', type: 'enemies', x: partX(enemies.part), y: 330, effect: 'dust' });
    }
    if (state.guard && (state.guard.left -= seconds) <= 0) endGuard(state);
    build(state, input.aHit);
    if (state.done) return;
    if (input.bHit && !state.guard) blow(state);
    // The others work as well, but not while enemies stand at the wall or all of them keep guard.
    if (state.guard || state.enemies) return;
    state.workClock += seconds;
    if (state.workClock < settings.workerSeconds) return;
    state.workClock = 0;
    lay(state, state.wall.indexOf(Math.min(...state.wall)), 0);
  },
};

export const partAt = (x: number) => clamp(Math.round((x - partX(0)) / WIDE), 0, PARTS - 1);
export const atCart = (x: number) => CARTS.some((cart) => Math.abs(cart - x) < settings.reach);
/** The nearest part that is not finished. */
export const openPart = (state: NehemiaState) => {
  const open = state.wall.flatMap((layers, part) => (layers < settings.layers ? [{ x: partX(part), y: 0, part }] : []));
  return nearest({ x: state.nehemiah.x, y: 0 }, open)?.part ?? 0;
};

function build(state: NehemiaState, pressed: boolean) {
  const { nehemiah, carried, enemies, guard } = state;
  const part = partAt(nehemiah.x);
  const room = Math.abs(partX(part) - nehemiah.x) < WIDE / 2 + 4 && state.wall[part] < settings.layers;
  const fetch = carried < settings.carry && atCart(nehemiah.x);
  if (enemies && !guard) state.hint = near(state) ? { key: 'hint.horn', button: 'b' } : { key: 'hint.enemies' };
  else if (fetch) state.hint = { key: 'hint.take', button: 'a' };
  else if (!carried) state.hint = { key: 'hint.cart' };
  else state.hint = room ? { key: 'hint.put', button: 'a' } : { key: 'hint.gap' };
  if (!pressed) return;
  if (fetch) {
    state.carried++;
    state.idle = 0;
    emit(state, { sound: 'stone', x: nehemiah.x, y: 420, effect: 'dust' });
  } else if (carried && room) {
    state.carried--;
    state.idle = 0;
    lay(state, part, settings.stonePoints);
  }
}

function lay(state: NehemiaState, part: number, points: number) {
  state.wall[part]++;
  state.placed++;
  state.score += points;
  state.day = Math.round((state.placed / ALL) * settings.days);
  emit(state, { sound: 'stone', type: 'laid', x: partX(part), y: 380 - state.wall[part] * 34, effect: 'dust', text: points ? `+${points}` : undefined });
  if (state.placed === ALL) {
    state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
    state.done = true;
    state.hint = null;
    state.enemies = state.guard = null;
    emit(state, { sound: 'success' });
    return tell(state, 'ending', 11);
  }
  if (state.enemies || state.guard || state.placed < (settings.enemiesAfter[state.visits] ?? Infinity)) return;
  // They look for a place where the wall is still low.
  const low = Math.min(...state.wall);
  const places = state.wall.flatMap((layers, i) => (layers === low ? [i] : []));
  state.enemies = { part: places[Math.floor(state.random() * places.length)], waited: 0 };
  state.visits++;
  emit(state, { sound: 'drum', type: 'enemies' });
}

const near = (state: NehemiaState) => Math.abs(partX(state.enemies!.part) - state.nehemiah.x) < settings.hornReach;

function blow(state: NehemiaState) {
  const helped = state.enemies !== null && near(state);
  state.guard = { x: state.nehemiah.x, left: helped ? settings.guardSeconds : 1.6, helped };
  emit(state, { sound: 'horn', type: 'horn' });
  if (!helped) return;
  const points = settings.hornPoints + waitPoints(settings.quickPoints, state.enemies!.waited, settings.comeSeconds);
  state.score += points;
  state.idle = 0;
  emit(state, { type: 'gathered', x: state.nehemiah.x, y: 350, effect: 'sparkle', text: `+${points}` });
}

function endGuard(state: NehemiaState) {
  if (state.guard!.helped) {
    state.enemies = null;
    emit(state, { sound: 'success', type: 'away' });
  }
  state.guard = null;
}
