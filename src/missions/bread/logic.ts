import { clamp, distance, emit, nearest, tell, waitPoints, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export type Food = 'bread' | 'fish';
export interface Group {
  x: number;
  y: number;
  /** What the group asks for right now. */
  wish: Food | null;
  eaten: number;
}

export interface BreadState extends BaseState {
  helper: { x: number; y: number; facing: number; moving: boolean };
  phase: 'serve' | 'collect';
  groups: Group[];
  food: Food | null;
  served: number;
  /** Full baskets that still stand in the grass. */
  baskets: { x: number; y: number }[];
  carried: number;
  brought: number;
}

/** Where bread and fish stand; the full baskets go there too. */
export const PLACES: Record<Food, { x: number; y: number }> = { bread: { x: 96, y: 300 }, fish: { x: 96, y: 430 } };
export const STORE = { x: 96, y: 365 };
const GROUPS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: 300 + (i % 4) * 176 + (i > 3 ? 40 : 0), y: i > 3 ? 440 : 290 }));

/** Two groups ask at the same time, never more than are still to be served. */
function ask(state: BreadState) {
  const asking = state.groups.filter(({ wish }) => wish).length;
  if (asking >= settings.asking || state.served + asking >= settings.servings) return;
  const fewest = Math.min(...state.groups.filter(({ wish }) => !wish).map(({ eaten }) => eaten));
  const quiet = state.groups.filter(({ wish, eaten }) => !wish && eaten === fewest);
  const group = quiet[Math.floor(state.random() * quiet.length)];
  const other = state.groups.find(({ wish }) => wish)?.wish;
  group.wish = other ? (other === 'bread' ? 'fish' : 'bread') : state.random() < 0.5 ? 'bread' : 'fish';
}

function serve(state: BreadState, pressed: boolean) {
  const { helper } = state;
  const place = (['bread', 'fish'] as const).find((food) => distance(helper, PLACES[food]) < settings.reach);
  const group = nearest(helper, state.groups);
  const near = group && distance(helper, group) < settings.reach ? group : undefined;
  const wanted = state.food !== null && near?.wish === state.food;
  if (wanted) state.hint = { key: 'hint.give', button: 'a' };
  else if (place && place !== state.food) state.hint = { key: `hint.take-${place}`, button: 'a' };
  else state.hint = { key: state.food ? 'hint.carry' : 'hint.look' };
  if (!pressed) return;
  if (wanted) {
    near.wish = null;
    near.eaten++;
    state.food = null;
    state.served++;
    state.score += settings.points;
    state.idle = 0;
    emit(state, { sound: 'success', x: near.x, y: near.y - 50, effect: 'heart', text: `+${settings.points}` });
    if (state.served === settings.servings) {
      state.phase = 'collect';
      state.baskets = Array.from({ length: settings.baskets }, (_, i) => ({ x: 236 + (i % 6) * 126 + (i > 5 ? 34 : 0), y: i > 5 ? 474 : 350 }));
      tell(state, 'collect', 9);
    }
  } else if (place) {
    state.food = place;
    state.idle = 0;
    emit(state, { sound: 'collect', x: PLACES[place].x, y: PLACES[place].y - 40 });
  } else if (near && state.food) emit(state, { sound: 'no', type: 'wrong', x: near.x, y: near.y });
}

function collect(state: BreadState, pressed: boolean) {
  const { helper } = state;
  const basket = nearest(helper, state.baskets);
  const near = basket && distance(helper, basket) < 52 && state.carried < settings.carry ? basket : undefined;
  const home = distance(helper, STORE) < 110 && state.carried > 0;
  if (near) state.hint = { key: 'hint.basket', button: 'a' };
  else if (home) state.hint = { key: 'hint.put', button: 'a' };
  else state.hint = { key: state.carried === settings.carry || !basket ? 'hint.home' : 'hint.baskets' };
  if (!pressed) return;
  if (near) {
    state.baskets = state.baskets.filter((other) => other !== near);
    state.carried++;
    state.idle = 0;
    emit(state, { sound: 'collect', x: near.x, y: near.y - 20, effect: 'sparkle' });
  } else if (home) {
    const points = state.carried * settings.basketPoints;
    state.brought += state.carried;
    state.carried = 0;
    state.score += points;
    state.idle = 0;
    emit(state, { sound: 'wood', x: STORE.x, y: STORE.y - 60, effect: 'sparkle', text: `+${points}` });
    if (state.brought < settings.baskets) return;
    // Hungry people should not wait long.
    state.score += waitPoints(settings.timePoints, state.time, settings.seconds);
    state.stars = 3;
    state.done = true;
    tell(state, 'ending', 9);
  }
}

export const logic: Logic<BreadState> = {
  progress: (state) => state.phase === 'serve' ? (state.served / settings.servings) * 0.6 : 0.6 + (state.brought / settings.baskets) * 0.4,

  create(base, demo) {
    const state: BreadState = {
      ...base,
      helper: { x: 200, y: 365, facing: 1, moving: false },
      phase: 'serve',
      groups: GROUPS.map((place) => ({ ...place, wish: null, eaten: 0 })),
      food: null,
      served: 0,
      baskets: [],
      carried: 0,
      brought: 0,
    };
    if (!demo) tell(state, 'intro', 11);
    return state;
  },

  step(state, input, seconds) {
    const { helper } = state;
    helper.moving = input.x !== 0 || input.y !== 0;
    if (input.x) helper.facing = input.x;
    walk(helper, input, settings.speed * seconds);
    helper.x = clamp(helper.x, 60, 910);
    helper.y = clamp(helper.y, 280, 484);
    if (input.bHit) emit(state, { sound: 'whoosh', type: 'call', x: helper.x, y: helper.y - 60 });
    if (state.phase === 'collect') return collect(state, input.aHit);
    ask(state);
    serve(state, input.aHit);
  },
};
