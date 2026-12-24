import { clamp, distance, emit, nearest, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export interface Patch {
  x: number;
  y: number;
  /** 1 to 3: how many squares of the jar it fills. */
  size: number;
}

export interface MannaState extends BaseState {
  child: { x: number; y: number; facing: number; moving: boolean };
  patches: Patch[];
  /** 0 to 5: the six mornings. */
  day: number;
  /** 0 is sunrise, 1 is the hot sun. */
  sun: number;
  basket: number;
  /** Seconds of the night that are left, or 0 by day. */
  night: number;
  /** Mornings on which the child brought exactly enough. */
  exact: number;
  melt: number;
}

/** The place in front of the tent. */
export const TENT = { x: 150, y: 372 };
export const need = (state: MannaState) => settings.need[state.day];

function morning(state: MannaState) {
  state.sun = state.basket = state.melt = 0;
  state.patches = [];
  // Twice the usual amount lies there on the sixth morning.
  const count = state.day === 5 ? settings.patches + 4 : settings.patches;
  for (let tries = 0; state.patches.length < count && tries < 300; tries++) {
    const patch = { x: 290 + state.random() * 620, y: 250 + state.random() * 215, size: 1 + Math.floor(state.random() * 3) };
    if (state.patches.every((other) => distance(other, patch) > 74)) state.patches.push(patch);
  }
}

function evening(state: MannaState) {
  state.night = settings.nightSeconds;
  state.idle = 0;
  emit(state, { type: 'night' });
}

function nextDay(state: MannaState) {
  state.night = 0;
  if (state.day === settings.need.length - 1) {
    state.stars = state.exact >= settings.threeStars ? 3 : state.exact >= settings.twoStars ? 2 : 1;
    state.done = true;
    // The seventh day: no manna, and everybody rests.
    state.patches = [];
    state.sun = 0.3;
    return tell(state, 'ending', 9);
  }
  state.day++;
  morning(state);
  if (state.day === 5) tell(state, 'double', 8);
}

/** The hot sun melts one patch after the other. */
function shine(state: MannaState, seconds: number) {
  state.sun += seconds / settings.daySeconds[state.day];
  if (state.sun > settings.meltFrom) {
    state.melt += seconds;
    if (state.melt > settings.meltEvery && state.patches.length) {
      state.melt = 0;
      const patch = state.patches[Math.floor(state.random() * state.patches.length)];
      emit(state, { type: 'melt', x: patch.x, y: patch.y });
      if (--patch.size === 0) state.patches = state.patches.filter((other) => other !== patch);
    }
  }
  if (state.sun < 1) return;
  // Nobody goes hungry: the neighbours share.
  emit(state, { sound: 'retry', type: 'shared' });
  evening(state);
}

export const logic: Logic<MannaState> = {
  progress: (state) => (state.day + state.sun) / settings.need.length,

  create(base, demo) {
    const state: MannaState = {
      ...base,
      child: { x: 230, y: 390, facing: 1, moving: false },
      patches: [],
      day: 0,
      sun: 0,
      basket: 0,
      night: 0,
      exact: 0,
      melt: 0,
    };
    morning(state);
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    const { child } = state;
    if (state.night > 0) {
      child.moving = false;
      state.hint = null;
      state.night -= seconds;
      if (state.night <= 0) nextDay(state);
      return;
    }
    child.moving = input.x !== 0 || input.y !== 0;
    if (input.x) child.facing = input.x;
    walk(child, input, settings.speed * seconds);
    child.x = clamp(child.x, 110, 930);
    child.y = clamp(child.y, 236, 474);
    shine(state, seconds);
    if (state.night > 0) return;

    const missing = need(state) - state.basket;
    const patch = nearest(child, state.patches);
    const near = patch && distance(child, patch) < settings.reach;
    const home = distance(child, TENT) < 90;
    if (missing < 0) state.hint = { key: 'hint.back', button: 'b' };
    else if (missing === 0) state.hint = { key: 'hint.home', button: home ? 'a' : undefined };
    else state.hint = near ? { key: 'hint.take', button: 'a' } : { key: 'hint.search' };

    if (input.bHit && state.basket > 0) {
      state.basket--;
      state.patches.push({ x: clamp(child.x + child.facing * 34, 290, 920), y: child.y, size: 1 });
      emit(state, { sound: 'rustle', x: child.x, y: child.y - 20, effect: 'dust' });
      return;
    }
    if (!input.aHit) return;
    if (home && missing === 0) {
      const points = settings.points + Math.round((1 - state.sun) * settings.sunPoints);
      state.exact++;
      state.score += points;
      emit(state, { sound: 'success', x: TENT.x, y: TENT.y - 40, effect: 'heart', text: `+${points}` });
      return evening(state);
    }
    if (home && !near) return emit(state, { sound: 'no', type: 'wrong' });
    if (!near) return;
    state.patches = state.patches.filter((other) => other !== patch);
    state.basket += patch.size;
    state.idle = 0;
    emit(state, { sound: state.basket > need(state) ? 'no' : 'collect', type: 'take', x: patch.x, y: patch.y, effect: 'sparkle' });
  },
};
