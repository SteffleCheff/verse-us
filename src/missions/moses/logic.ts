import { clamp, distance, emit, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export type Kind = 'reeds' | 'person' | 'cow' | 'birds';
/** Something that comes between the sister and the basket. */
export interface Blocker {
  kind: Kind;
  number: number;
  x: number;
  y: number;
  goal: number;
  facing: number;
  mode: 'coming' | 'standing' | 'leaving';
  left: number;
}

export interface MosesState extends BaseState {
  /** Exodus 2:4-9: she watches, the basket is found, she asks, she fetches her mother and brings her. */
  phase: 'watch' | 'found' | 'ask' | 'fetch' | 'bring';
  sister: { x: number; y: number; facing: number; moving: boolean };
  /** She stands on the tips of her toes and looks over the reeds. */
  tiptoe: boolean;
  mother: { x: number; y: number; facing: number; moving: boolean };
  blocker: Blocker | null;
  /** How many came so far, and seconds until the next. */
  came: number;
  next: number;
  /** Seconds with the basket in sight, seconds without. */
  seen: number;
  unseen: number;
  /** Seconds since Pharaoh's daughter came. */
  arrival: number;
}

export const BASKET = { x: 480, y: 470 };
/** Here she stands "at a distance". */
export const FAR = 300;
export const PRINCESS = { x: 566, y: 392 };
export const HOME = { x: 120, y: 316 };
const LANES: Record<Kind, number> = { reeds: 428, person: 372, cow: 376, birds: 388 };
const KINDS: Kind[] = ['reeds', 'cow', 'person', 'birds', 'person', 'reeds', 'birds', 'cow'];

/** Where her look passes at a certain height of the picture. */
export const sightAt = (state: MosesState, y: number) => state.sister.x + ((y - FAR) / (BASKET.y - FAR)) * (BASKET.x - state.sister.x);

export function blocked(state: MosesState) {
  const { blocker, tiptoe } = state;
  if (!blocker || (blocker.kind === 'reeds' && tiptoe)) return false;
  if (blocker.kind === 'birds' && blocker.mode !== 'standing') return false;
  return Math.abs(blocker.x - sightAt(state, blocker.y)) < 38;
}

function come(state: MosesState, seconds: number) {
  const { blocker } = state;
  if (!blocker) {
    if ((state.next -= seconds) > 0) return;
    const kind = KINDS[state.came % KINDS.length];
    const goal = clamp(sightAt(state, LANES[kind]), 80, 880);
    const facing = goal < 480 ? 1 : -1;
    // Reeds grow where they stand: the wind bends them into the way.
    state.blocker = { kind, number: state.came++, x: kind === 'reeds' ? goal : facing > 0 ? -60 : 1020, y: LANES[kind], goal, facing, mode: kind === 'reeds' ? 'standing' : 'coming', left: settings.standsSeconds[kind] };
    emit(state, { sound: 'rustle' });
    return;
  }
  if (blocker.mode === 'standing') {
    if ((blocker.left -= seconds) <= 0) leave(state);
    return;
  }
  const speed = settings.moverSpeed * (blocker.kind === 'birds' ? 3 : blocker.mode === 'leaving' && blocker.kind === 'cow' ? 2 : 1.6);
  blocker.x += blocker.facing * speed * seconds;
  if (blocker.mode === 'coming' && (blocker.goal - blocker.x) * blocker.facing <= 0) blocker.mode = 'standing';
  if (blocker.x < -80 || blocker.x > 1040) leave(state);
}

function leave(state: MosesState) {
  const { blocker } = state;
  if (blocker && blocker.kind !== 'reeds' && blocker.mode === 'standing') blocker.mode = 'leaving';
  else {
    state.blocker = null;
    state.next = state.seen > settings.watchSeconds / 2 ? settings.pauseLate : settings.pause;
  }
}

function watch(state: MosesState, clap: boolean, seconds: number) {
  come(state, seconds);
  const { sister, blocker } = state;
  if (clap) {
    emit(state, { sound: 'wood', type: 'clap', x: sister.x, y: sister.y - 60 });
    if (blocker && (blocker.kind === 'cow' || blocker.kind === 'birds') && blocker.mode === 'standing') {
      leave(state);
      state.score += settings.clearPoints;
      emit(state, { sound: blocker.kind === 'cow' ? 'cow' : 'bird', x: blocker.x, y: blocker.y - 40, effect: 'dust', text: `+${settings.clearPoints}` });
    }
  }
  if (blocked(state)) {
    state.unseen += seconds;
    const kind = state.blocker!.kind;
    state.hint = kind === 'reeds' ? { key: 'hint.reeds', button: 'a' } : kind === 'person' ? { key: 'hint.person' } : { key: 'hint.clap', button: 'b' };
    return;
  }
  state.hint = { key: 'hint.watch' };
  const before = Math.floor(state.seen);
  state.seen += seconds;
  state.idle = 0;
  if (Math.floor(state.seen) > before) state.score += settings.pointsPerSecond;
  if (state.seen < settings.watchSeconds) return;
  state.phase = 'found';
  state.tiptoe = false;
  state.blocker = null;
  emit(state, { sound: 'success' });
}

function meet(state: MosesState, pressed: boolean) {
  const { sister, mother, phase } = state;
  const goal = phase === 'fetch' ? HOME : PRINCESS;
  const near = distance(sister, goal) < settings.reach;
  if (phase === 'bring') {
    state.hint = { key: 'hint.bring' };
    if (!near) return;
    state.score += settings.homePoints;
    state.stars = state.unseen <= settings.threeStarsUpTo ? 3 : 2;
    state.done = true;
    state.hint = null;
    emit(state, { sound: 'success', x: mother.x, y: mother.y - 60, effect: 'heart' });
    return tell(state, 'ending', 12);
  }
  state.hint = near ? { key: phase === 'ask' ? 'hint.ask' : 'hint.call', button: 'a' } : { key: phase === 'ask' ? 'hint.princess' : 'hint.home' };
  if (!near || !pressed) return;
  const points = phase === 'ask' ? settings.askPoints : settings.motherPoints;
  state.score += points;
  state.idle = 0;
  emit(state, { sound: 'collect', x: goal.x, y: goal.y - 70, effect: 'heart', text: `+${points}` });
  state.phase = phase === 'ask' ? 'fetch' : 'bring';
  if (phase === 'ask') tell(state, 'go', 10);
}

/** The mother walks behind her daughter. */
function follow(state: MosesState, seconds: number) {
  const { mother, sister } = state;
  mother.moving = state.phase === 'bring' && distance(mother, sister) > 54;
  if (!mother.moving) return;
  mother.facing = Math.sign(sister.x - mother.x) || 1;
  walk(mother, { x: sister.x - mother.x, y: sister.y - mother.y }, settings.speed * seconds);
}

export const logic: Logic<MosesState> = {
  progress: (state) => ({ watch: 0.65 * (state.seen / settings.watchSeconds), found: 0.65, ask: 0.7, fetch: 0.8, bring: 0.9 })[state.phase],

  create(base, demo) {
    const state: MosesState = {
      ...base,
      phase: 'watch',
      sister: { x: 300, y: FAR, facing: 1, moving: false },
      tiptoe: false,
      mother: { ...HOME, x: HOME.x - 24, facing: 1, moving: false },
      blocker: null,
      came: 0,
      next: 2,
      seen: 0,
      unseen: 0,
      arrival: 0,
    };
    if (!demo) tell(state, 'intro', 12);
    return state;
  },

  step(state, input, seconds) {
    const { sister, phase } = state;
    if (phase === 'found') {
      sister.moving = false;
      sister.facing = Math.sign(BASKET.x - sister.x) || 1;
      state.hint = { key: 'hint.found' };
      state.idle = 0;
      if ((state.arrival += seconds) < settings.arrivalSeconds) return;
      state.phase = 'ask';
      return tell(state, 'found', 12);
    }
    // While she watches she stays at a distance, only to the left and right.
    const stick = { x: input.x, y: phase === 'watch' ? 0 : input.y };
    state.tiptoe = phase === 'watch' && input.a && !stick.x;
    sister.moving = stick.x !== 0 || stick.y !== 0;
    if (stick.x) sister.facing = stick.x;
    walk(sister, stick, settings.speed * seconds);
    sister.x = clamp(sister.x, 60, 900);
    sister.y = clamp(sister.y, FAR - 10, 396);
    follow(state, seconds);
    if (phase === 'watch') watch(state, input.bHit, seconds);
    else meet(state, input.aHit);
  },
};
