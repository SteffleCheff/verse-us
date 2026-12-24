import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export const CART = 90;
export const GROUND = 480;
export const SHAPES = 7;

export interface Gap {
  x: number;
  y: number;
  shape: number;
  /** Quarter turns to the right. */
  turn: number;
  filled: boolean;
}

export interface NehemiaState extends BaseState {
  builder: { x: number; facing: number; moving: boolean };
  gaps: Gap[];
  /** The stone that lies ready on the cart or that the builder carries. */
  stone: { shape: number; turn: number; carried: boolean; tries: number } | null;
  placed: number;
  day: number;
  /** The place where the horn calls everyone together. */
  horn: number | null;
}

export const logic: Logic<NehemiaState> = {
  progress: (state) => state.placed / state.gaps.length,

  create(base, demo) {
    const state: NehemiaState = {
      ...base,
      builder: { x: 200, facing: -1, moving: false },
      gaps: gapsFor(base.random),
      stone: null,
      placed: 0,
      day: 0,
      horn: null,
    };
    bringStone(state);
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { builder, stone } = state;
    builder.moving = input.x !== 0;
    if (input.x) builder.facing = input.x;
    builder.x = clamp(builder.x + input.x * settings.speed * seconds, 40, 920);

    if (state.horn !== null) {
      state.hint = { key: 'hint.horn' };
      if (Math.abs(builder.x - state.horn) > settings.reach) return;
      state.score += settings.hornPoints;
      state.idle = 0;
      emit(state, { sound: 'success', type: 'gathered', x: state.horn, y: 360, effect: 'sparkle', text: `+${settings.hornPoints}` });
      state.horn = null;
      return;
    }
    if (!stone) return;
    if (!stone.carried) {
      const atCart = Math.abs(builder.x - CART) < settings.reach;
      state.hint = atCart ? { key: 'hint.take', button: 'a' } : { key: 'hint.cart' };
      if (!input.aHit || !atCart) return;
      stone.carried = true;
      emit(state, { sound: 'stone', x: builder.x, y: 380, effect: 'dust' });
      return;
    }
    if (input.bHit) {
      stone.turn = (stone.turn + 1) % 4;
      emit(state, { sound: 'turn', type: 'turned' });
    }
    const here = state.gaps.filter((gap) => !gap.filled && Math.abs(gap.x - builder.x) < settings.reach);
    const fits = here.find((gap) => matches(gap, stone));
    const turnable = here.some((gap) => gap.shape === stone.shape);
    state.hint = fits ? { key: 'hint.put', button: 'a' } : turnable ? { key: 'hint.turn', button: 'b' } : { key: 'hint.find' };
    if (!input.aHit || here.length === 0) return;
    if (fits) return fill(state, fits);
    stone.tries++;
    emit(state, { sound: 'no', type: 'wrong', x: builder.x, y: 360 });
  },
};

export const matches = (gap: Gap, stone: { shape: number; turn: number }) => gap.shape === stone.shape && gap.turn === stone.turn;

/** Two rows of five. All seven shapes appear, three of them twice. */
function gapsFor(random: () => number): Gap[] {
  const shapes = Array.from({ length: SHAPES }, (_, i) => i);
  const pool = [...shapes, ...shapes.sort(() => random() - 0.5).slice(0, 3)];
  return Array.from({ length: 10 }, (_, i) => ({
    x: 236 + (i % 5) * 146,
    y: i < 5 ? 372 : 268,
    shape: pool.splice(Math.floor(random() * pool.length), 1)[0],
    turn: Math.floor(random() * 4),
    filled: false,
  }));
}

function bringStone(state: NehemiaState) {
  const open = state.gaps.filter((gap) => !gap.filled);
  // The lower row first, as a wall is built.
  const row = open.filter((gap) => gap.y === open[0].y);
  const goal = row[Math.floor(state.random() * row.length)];
  state.stone = { shape: goal.shape, turn: (goal.turn + 1 + Math.floor(state.random() * 3)) % 4, carried: false, tries: 0 };
}

function fill(state: NehemiaState, gap: Gap) {
  const points = Math.max(4, settings.stonePoints - state.stone!.tries * settings.wrongCosts);
  gap.filled = true;
  state.stone = null;
  state.score += points;
  state.idle = 0;
  state.day = settings.days[state.placed];
  state.placed++;
  emit(state, { sound: 'stone', type: 'filled', x: gap.x, y: gap.y, effect: 'dust', text: `+${points}` });
  if (state.placed === state.gaps.length) {
    state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
    state.done = true;
    state.hint = null;
    emit(state, { sound: 'success' });
    return tell(state, 'ending', 10);
  }
  bringStone(state);
  const call = settings.hornAfter.indexOf(state.placed);
  if (call < 0) return;
  state.horn = settings.hornAt[call];
  emit(state, { sound: 'horn', type: 'horn' });
}
