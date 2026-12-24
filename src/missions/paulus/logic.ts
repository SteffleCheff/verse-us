import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

/** The water between the far waves and the lower edge of the screen. */
export const WATER = { top: 290, bottom: 470 };
export const LENGTH = settings.length;

export interface Obstacle {
  x: number;
  y: number;
  kind: number;
  hit: boolean;
}

export interface Wave {
  x: number;
  passed: boolean;
}

export interface PaulusState extends BaseState {
  trip: number;
  phase: 'riding' | 'climbing' | 'ashore';
  /** Seconds left in "climbing" and "ashore". */
  left: number;
  plank: { x: number; y: number; speed: number; tilt: number; spin: number; holding: boolean };
  obstacles: Obstacle[];
  waves: Wave[];
  /** Wind from one side: first it is only shown, then it pushes. */
  gust: { side: number; warn: number; left: number } | null;
  nextGust: number;
  safe: number;
  tripPoints: number;
}

export const logic: Logic<PaulusState> = {
  progress: (state) => (state.trip + state.plank.x / LENGTH) / settings.groups.length,

  create(base, demo) {
    const state: PaulusState = {
      ...base,
      trip: 0,
      phase: 'riding',
      left: 0,
      plank: { x: 0, y: 380, speed: settings.speed, tilt: 0, spin: 0, holding: false },
      obstacles: [],
      waves: [],
      gust: null,
      nextGust: 4,
      safe: 0,
      tripPoints: settings.tripPoints,
    };
    launch(state);
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    if (state.phase === 'ashore') return land(state, seconds);
    if (state.phase === 'climbing') {
      state.left -= seconds + (input.aHit ? settings.climbPerPress : 0);
      if (input.aHit) emit(state, { sound: 'splash', x: 300, y: state.plank.y, effect: 'splash' });
      state.hint = { key: 'hint.climb', button: 'a' };
      if (state.left <= 0) state.phase = 'riding';
      return;
    }
    ride(state, input, seconds);
  },
};

const harder = (state: PaulusState, [from, to]: number[]) => from + ((to - from) * state.trip) / (settings.groups.length - 1);

function launch(state: PaulusState) {
  const { random, trip } = state;
  state.phase = 'riding';
  Object.assign(state.plank, { x: 0, y: 380, speed: settings.speed, tilt: 0, spin: 0, holding: false });
  const count = 4 + trip;
  const gap = (LENGTH - 600) / count;
  state.obstacles = Array.from({ length: count }, (_, i) => ({ x: 420 + (i + random() * 0.5) * gap, y: WATER.top + 15 + random() * (WATER.bottom - WATER.top - 30), kind: Math.floor(random() * 3), hit: false }));
  state.waves = Array.from({ length: 2 + Math.floor(trip / 2) }, (_, i, all = 2 + Math.floor(trip / 2)) => ({ x: 900 + ((i + random() * 0.4) * (LENGTH - 500)) / all, passed: false }));
  state.gust = null;
  state.nextGust = 3 + random() * 2;
  state.tripPoints = settings.tripPoints;
}

function ride(state: PaulusState, input: Parameters<typeof logic.step>[1], seconds: number) {
  const { plank } = state;
  plank.holding = input.b;
  if (input.aHit && !input.b) {
    plank.speed = Math.min(settings.topSpeed, plank.speed + settings.strokeSpeed);
    emit(state, { sound: 'splash', type: 'stroke' });
  }
  const pace = input.b ? settings.holdSpeed : settings.speed;
  plank.speed += (pace - plank.speed) * Math.min(1, seconds * (input.b ? 4 : 1.1));
  plank.x += plank.speed * seconds;
  plank.y = clamp(plank.y + input.y * settings.steer * seconds, WATER.top, WATER.bottom);

  blow(state, seconds);
  const force = input.b ? settings.holdForce : 1;
  const push = state.gust && state.gust.warn <= 0 ? state.gust.side * harder(state, settings.gust) : 0;
  const swell = (Math.sin(state.time * 1.7) + 0.6 * Math.sin(state.time * 2.9 + 1)) * harder(state, settings.swell);
  plank.spin += (input.x * settings.lean + (push + swell) * force + plank.tilt * settings.tipping) * seconds;
  plank.spin *= Math.exp(-(input.b ? settings.holdCalm : settings.calm) * seconds);
  plank.tilt += plank.spin * seconds;

  for (const wave of state.waves) {
    wave.x -= 60 * seconds;
    if (wave.passed || wave.x > plank.x + 20) continue;
    wave.passed = true;
    plank.spin -= harder(state, settings.waveKick) * force;
    emit(state, { sound: 'splash', x: 340, y: plank.y, effect: 'splash' });
  }
  for (const thing of state.obstacles) {
    if (thing.hit || Math.abs(thing.x - plank.x) > 95 || Math.abs(thing.y - plank.y) > 24) continue;
    thing.hit = true;
    plank.spin += Math.sign(thing.x - plank.x) * -settings.bump;
    plank.speed *= 0.4;
    state.tripPoints -= settings.bumpCosts;
    emit(state, { sound: 'wood', x: 300 + thing.x - plank.x, y: thing.y, effect: 'dust' });
  }

  state.hint = hintFor(state);
  if (Math.abs(plank.tilt) > settings.fallAt) return tipOver(state);
  if (plank.x < LENGTH) return;
  state.phase = 'ashore';
  state.left = 2.6;
  state.idle = 0;
  state.safe += settings.groups[state.trip];
  const points = Math.max(10, state.tripPoints);
  state.score += points;
  state.hint = null;
  emit(state, { sound: 'success', type: 'ashore', x: 420, y: plank.y - 70, effect: 'heart', text: `+${points}` });
}

function hintFor(state: PaulusState): PaulusState['hint'] {
  const { gust, plank, waves } = state;
  if (gust || waves.some((wave) => !wave.passed && wave.x - plank.x < 330)) return { key: 'hint.hold', button: 'b' };
  if (Math.abs(plank.tilt) > 16) return { key: 'hint.lean' };
  return state.trip === 0 ? { key: 'hint.paddle', button: 'a' } : null;
}

function blow(state: PaulusState, seconds: number) {
  const { gust } = state;
  if (!gust) {
    state.nextGust -= seconds;
    if (state.nextGust > 0 || state.plank.x > LENGTH - 350) return;
    state.gust = { side: state.random() < 0.5 ? -1 : 1, warn: settings.warnSeconds, left: settings.gustSeconds };
    emit(state, { sound: 'whoosh' });
    return;
  }
  if (gust.warn > 0) gust.warn -= seconds;
  else gust.left -= seconds;
  if (gust.left > 0) return;
  state.gust = null;
  state.nextGust = 5.5 - state.trip * 0.6 + state.random() * 2;
}

/** Everyone slides into the water, holds on to the plank and climbs back on. */
function tipOver(state: PaulusState) {
  state.phase = 'climbing';
  state.left = settings.climbSeconds;
  state.gust = null;
  state.nextGust = 3;
  state.tripPoints -= settings.fallCosts;
  Object.assign(state.plank, { tilt: 0, spin: 0, speed: 0, holding: false });
  emit(state, { sound: 'splash', type: 'fall', x: 300, y: state.plank.y, effect: 'splash' });
}

function land(state: PaulusState, seconds: number) {
  state.left -= seconds;
  if (state.left > 0) return;
  state.trip++;
  if (state.trip < settings.groups.length) return launch(state);
  state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
  state.trip--;
  state.done = true;
  tell(state, 'ending', 10);
}
