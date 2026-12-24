import { clamp, emit, tell, waitPoints, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

/** The palm at the start and the five places among the reeds. */
export const PLACES = [46, 190, 340, 487, 633, 780];
export const PATH = 216;
export const SHORE = 378;
export const BASKET = { x: 890, y: 474 };
const HIDDEN = 32;

export interface Watcher {
  look: string;
  x: number;
  facing: number;
  /** "warn" is just before the head turns to the river. */
  mode: 'walking' | 'warn' | 'watching';
}

export interface MosesState extends BaseState {
  sister: { x: number; facing: number; moving: boolean; running: boolean; breath: number };
  /** The furthest place she has reached. */
  place: number;
  /** She has looked at the basket from the place she reached last. */
  looked: boolean;
  /** Seconds left of a look at the basket. */
  looking: number;
  watchers: Watcher[];
  /** The place she runs back to after someone has seen her. */
  back: number | null;
  seen: number;
  seenHere: boolean;
  /** Seconds since Pharaoh's daughter came into view, or null. */
  arrival: number | null;
}

export const isHidden = (x: number) => PLACES.some((place) => Math.abs(place - x) < HIDDEN);

export const logic: Logic<MosesState> = {
  progress: (state) => state.arrival !== null ? 1 : state.place / PLACES.length,

  create(base, demo) {
    const state: MosesState = {
      ...base,
      sister: { x: PLACES[0], facing: 1, moving: false, running: false, breath: 1 },
      place: 0,
      looked: true,
      looking: 0,
      watchers: settings.watchers.map(({ look, from }) => ({ look, x: from, facing: 1, mode: 'walking' })),
      back: null,
      seen: 0,
      seenHere: false,
      arrival: null,
    };
    state.watchers.forEach((_, i) => patrol(state, i));
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { sister } = state;
    state.watchers.forEach((_, i) => patrol(state, i));
    if (state.arrival !== null) return arrive(state, seconds);
    if (state.back !== null) return runBack(state, seconds);
    if (state.looking > 0) return look(state, seconds);

    const hidden = isHidden(sister.x);
    sister.moving = input.x !== 0;
    if (input.x) sister.facing = input.x;
    sister.running = sister.moving && input.a && sister.breath > 0;
    sister.breath = clamp(sister.breath + (sister.running ? -seconds / settings.breathSeconds : hidden ? seconds * settings.breathBack * 3 : seconds * settings.breathBack), 0, 1);
    sister.x = clamp(sister.x + input.x * (sister.running ? settings.run : settings.walk) * seconds, PLACES[0], PLACES[5]);
    // First a look at the basket, then on to the next reeds.
    if (!state.looked) sister.x = Math.min(sister.x, PLACES[state.place] + HIDDEN - 4);

    reach(state);
    if (input.bHit && hidden) {
      state.looking = settings.lookSeconds;
      sister.moving = false;
      return;
    }
    giveHint(state, hidden);
    if (!isHidden(sister.x) && state.watchers.some((watcher) => watcher.mode === 'watching' && Math.abs(watcher.x - sister.x) < settings.sightWidth)) spotted(state);
  },
};

/** Everyone walks up and down in a rhythm that never changes, so that a child can learn it. */
function patrol(state: MosesState, i: number) {
  const { from, to, walkSeconds, watchSeconds } = settings.watchers[i];
  const watcher = state.watchers[i];
  const half = walkSeconds + settings.warnSeconds + watchSeconds;
  const at = (state.time + i * 1.3) % (half * 2);
  const there = at < half;
  const part = at % half;
  const [a, b] = there ? [from, to] : [to, from];
  watcher.x = a + (b - a) * Math.min(1, part / walkSeconds);
  watcher.facing = Math.sign(b - a);
  watcher.mode = part < walkSeconds ? 'walking' : part < walkSeconds + settings.warnSeconds ? 'warn' : 'watching';
}

function reach(state: MosesState) {
  const next = state.place + 1;
  if (next >= PLACES.length || Math.abs(state.sister.x - PLACES[next]) > HIDDEN - 8) return;
  const points = settings.placePoints + (state.seenHere ? 0 : settings.unseenPoints);
  Object.assign(state, { place: next, looked: false, seenHere: false, idle: 0 });
  state.score += points;
  emit(state, { sound: 'rustle', type: 'place', x: PLACES[next], y: SHORE - 90, effect: 'sparkle', text: `+${points}` });
}

function look(state: MosesState, seconds: number) {
  state.looking -= seconds;
  state.hint = null;
  if (state.looking > 0 || state.looked) return;
  state.looked = true;
  state.score += settings.lookPoints;
  state.idle = 0;
  emit(state, { sound: 'collect', x: BASKET.x, y: BASKET.y - 50, effect: 'heart', text: `+${settings.lookPoints}` });
  if (state.place < PLACES.length - 1) return;
  state.arrival = 0;
  emit(state, { sound: 'success' });
}

function spotted(state: MosesState) {
  const { sister } = state;
  state.seen++;
  state.seenHere = true;
  // Back to the last reeds behind her. Nobody follows her.
  state.back = PLACES.filter((place) => place <= sister.x).at(-1)!;
  emit(state, { sound: 'retry', type: 'seen', x: sister.x, y: SHORE - 90 });
}

function runBack(state: MosesState, seconds: number) {
  const { sister } = state;
  state.hint = { key: 'hint.back' };
  sister.moving = sister.running = true;
  sister.facing = -1;
  sister.x = Math.max(state.back!, sister.x - 330 * seconds);
  if (sister.x > state.back!) return;
  state.back = null;
  sister.moving = sister.running = false;
}

function giveHint(state: MosesState, hidden: boolean) {
  const { watchers, sister } = state;
  if (!state.looked) state.hint = { key: 'hint.look', button: 'b' };
  else if (!hidden) state.hint = { key: 'hint.run', button: 'a' };
  else {
    const danger = watchers.some((watcher) => watcher.mode !== 'walking' && watcher.x > sister.x - 30 && watcher.x < sister.x + 150);
    state.hint = danger ? { key: 'hint.wait' } : { key: 'hint.go' };
  }
}

function arrive(state: MosesState, seconds: number) {
  state.arrival! += seconds;
  state.idle = 0;
  state.sister.moving = false;
  state.sister.facing = 1;
  state.hint = state.arrival! < 5 ? { key: 'hint.stay' } : null;
  if (state.arrival! < settings.arrivalSeconds) return;
  state.stars = state.seen <= settings.threeStarsUpTo ? 3 : state.seen <= settings.twoStarsUpTo ? 2 : 1;
  // The baby should not be alone for long.
  state.score += waitPoints(settings.timePoints, state.time, settings.seconds);
  state.done = true;
  tell(state, 'ending', 11);
}
