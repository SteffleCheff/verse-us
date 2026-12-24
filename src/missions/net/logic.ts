import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import type { Controls } from '../../core/input.ts';
import settings from './settings.json';

/** John 21:11. */
export const FISH = 153;
/** How far the boat can go up and down, in screen points. */
export const LANES = { top: 260, bottom: 420 };
const SINKING = 1.8;

export interface Rock {
  x: number;
  y: number;
  hit: boolean;
}

export interface NetState extends BaseState {
  phase: 'cast' | 'sinking' | 'row' | 'haul';
  /** Where the net will fall, on the right side of the boat. */
  aim: number;
  shoal: number;
  left: number;
  boat: { x: number; y: number; speed: number };
  rocks: Rock[];
  /** Counts the beats; a whole number is the moment to pull. */
  beat: number;
  lastBeat: number;
  /** Good pulls since the last pull with everybody. */
  power: number;
  good: number;
  pulls: number;
  fish: number;
}

/** Seconds between now and the nearest beat. */
export const offBeat = (state: NetState) => Math.abs(state.beat - Math.round(state.beat)) * settings.beat;
export const ready = (state: NetState) => state.power >= settings.together;

/** One pull with A. On the beat it is strong; beside the beat it still helps a little. */
function pull(state: NetState): 'good' | 'weak' {
  const now = Math.round(state.beat);
  const good = now !== state.lastBeat && offBeat(state) <= (state.help ? settings.helpWindow : settings.window);
  state.lastBeat = now;
  state.pulls++;
  if (!good) return 'weak';
  state.good++;
  state.power = Math.min(settings.together, state.power + 1);
  state.score += settings.points;
  state.idle = 0;
  return 'good';
}

/** A pulls on the beat, B pulls with everybody. Tells how strong the pull was. */
function pulled(state: NetState, input: Controls, x: number, y: number) {
  state.hint = ready(state) ? { key: 'hint.together', button: 'b' } : { key: state.phase === 'haul' ? 'hint.haul' : 'hint.row', button: 'a' };
  if (input.bHit && ready(state)) {
    state.power = 0;
    state.idle = 0;
    emit(state, { sound: 'drum', type: 'together', x, y, effect: 'splash' });
    return 'together';
  }
  if (!input.aHit) return null;
  const strength = pull(state);
  emit(state, { sound: strength === 'good' ? 'wood' : 'rustle', type: strength, x, y, effect: strength === 'good' ? 'sparkle' : undefined });
  return strength;
}

function cast(state: NetState, input: Controls, seconds: number) {
  state.aim = clamp(state.aim + input.x * settings.aimSpeed * seconds, 180, 780);
  state.shoal = 480 + Math.sin(state.time * 0.8 + 1) * 250;
  state.hint = { key: 'hint.cast', button: 'a' };
  if (!input.aHit) return;
  // The net gets full in any case: that does not depend on the child.
  const exact = Math.abs(state.aim - state.shoal) < settings.shoalReach;
  if (exact) state.score += settings.shoalPoints;
  state.phase = 'sinking';
  state.left = SINKING;
  state.idle = 0;
  state.hint = null;
  emit(state, { sound: 'splash', type: 'cast', x: state.aim, y: 420, effect: 'splash', text: exact ? `+${settings.shoalPoints}` : undefined });
}

function row(state: NetState, input: Controls, seconds: number) {
  const { boat } = state;
  const strength = pulled(state, input, 480, boat.y);
  if (strength) boat.speed += { good: settings.push, weak: settings.weakPush, together: settings.togetherPush }[strength];
  boat.speed *= Math.exp(-settings.drag * seconds);
  boat.y = clamp(boat.y + input.y * settings.steer * seconds, LANES.top, LANES.bottom);
  boat.x += boat.speed * seconds;
  for (const rock of state.rocks) {
    if (rock.hit || Math.abs(rock.x - boat.x) > 70 || Math.abs(rock.y - boat.y) > 34) continue;
    rock.hit = true;
    boat.speed *= 0.2;
    emit(state, { sound: 'stone', type: 'bump', x: 480, y: boat.y, effect: 'dust' });
  }
  if (boat.x < settings.length) return;
  boat.x = settings.length;
  boat.speed = 0;
  state.phase = 'haul';
  state.idle = 0;
  tell(state, 'beach', 8);
}

function haul(state: NetState, input: Controls) {
  const strength = pulled(state, input, 480, 400);
  if (!strength) return;
  state.fish = Math.min(FISH, state.fish + { good: settings.haulGood, weak: settings.haulWeak, together: settings.haulTogether }[strength]);
  if (state.fish < FISH) return;
  const share = state.good / state.pulls;
  state.stars = share >= settings.threeStars ? 3 : share >= settings.twoStars ? 2 : 1;
  state.done = true;
  tell(state, 'ending', 9);
}

export const logic: Logic<NetState> = {
  progress: (state) => state.phase === 'haul' ? 0.7 + 0.3 * (state.fish / FISH) : 0.7 * (state.boat.x / settings.length),

  create(base, demo) {
    const state: NetState = {
      ...base,
      phase: 'cast',
      aim: 300,
      shoal: 480,
      left: 0,
      boat: { x: 0, y: 340, speed: 0 },
      rocks: Array.from({ length: settings.rocks }, (_, i) => ({ x: 500 + i * 300, y: LANES.top + Math.floor(base.random() * 3) * 80, hit: false })),
      beat: 0,
      lastBeat: 0,
      power: 0,
      good: 0,
      pulls: 0,
      fish: 0,
    };
    if (!demo) tell(state, 'intro', 11);
    return state;
  },

  step(state, input, seconds) {
    if (state.phase === 'cast') return cast(state, input, seconds);
    if (state.phase === 'sinking') {
      state.left -= seconds;
      if (state.left > 0) return;
      state.phase = 'row';
      return tell(state, 'full', 9);
    }
    const before = Math.floor(state.beat);
    state.beat += seconds / settings.beat;
    if (Math.floor(state.beat) > before) emit(state, { sound: 'tick', type: 'beat' });
    if (state.phase === 'row') row(state, input, seconds);
    else haul(state, input);
  },
};
