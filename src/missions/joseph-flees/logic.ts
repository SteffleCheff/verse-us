import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

/** Jars stand on lanes, a bench lies across the whole way, a cloth hangs across it. */
export type Kind = 'jars' | 'bench' | 'cloth' | 'light' | 'corner' | 'door';

export interface Thing {
  kind: Kind;
  /** How far in front of Joseph. */
  away: number;
  /** Jars: the lanes they block. Light: the lane it shines on. */
  lanes: number[];
  /** Corner: where the way goes on. */
  side: -1 | 1;
  passed: boolean;
}

export interface FleeState extends BaseState {
  /** -1, 0 or 1. */
  lane: number;
  /** Where he is between the lanes, on the way to the chosen one. */
  x: number;
  stickBefore: number;
  height: number;
  rising: number;
  /** Seconds in which a jump that was pressed too early still counts. */
  wish: number;
  /** Seconds that he still ducks. */
  ducking: number;
  stumbling: number;
  stumbles: number;
  corridor: number;
  things: Thing[];
  speed: number;
  /** How far he has run, for the floor and the walls. */
  way: number;
  /** The side of the last corner, and the seconds since then. */
  turned: number;
  sinceTurn: number;
}

/** Screen points between two lanes where he runs, and the ground there. */
export const LANE = 130;
export const GROUND = 440;

/** From 0 in the first corridor to 1 in the last one. */
const late = (state: FleeState) => state.corridor / (settings.corridors - 1);
const between = ([first, last]: number[], share: number) => first + (last - first) * share;
export const cornerOf = (state: FleeState) => state.things.find((thing) => thing.kind === 'corner' && thing.away < state.speed * settings.cornerSeconds);

export const logic: Logic<FleeState> = {
  progress: (state) => {
    const end = state.things.at(-1);
    return (state.corridor + (end ? clamp(1 - end.away / lengthOf(state), 0, 1) : 1)) / settings.corridors;
  },

  create(base, demo) {
    const state: FleeState = {
      ...base,
      lane: 0,
      x: 0,
      stickBefore: 0,
      height: 0,
      rising: 0,
      wish: 0,
      ducking: 0,
      stumbling: 0,
      stumbles: 0,
      corridor: 0,
      things: [],
      speed: settings.speeds[0],
      way: 0,
      turned: 0,
      sinceTurn: 9,
    };
    fillCorridor(state);
    if (!demo) tell(state, 'intro', 14);
    return state;
  },

  step(state, input, seconds) {
    state.stumbling = Math.max(0, state.stumbling - seconds);
    state.sinceTurn += seconds;
    const wanted = between(settings.speeds, late(state)) * (state.stumbling > 0 ? 0.5 : 1);
    state.speed += (wanted - state.speed) * Math.min(1, seconds * 6);
    state.way += state.speed * seconds;

    const corner = cornerOf(state);
    if (corner && input.x === corner.side) turn(state, corner);
    else if (input.x !== 0 && input.x !== state.stickBefore) {
      const lane = clamp(state.lane + input.x, -1, 1);
      if (lane !== state.lane) emit(state, { sound: 'step' });
      state.lane = lane;
    }
    state.stickBefore = input.x;
    state.x += clamp(state.lane - state.x, -seconds / settings.laneSeconds, seconds / settings.laneSeconds);

    jumpAndDuck(state, input.aHit || input.y === -1, input.b || input.y === 1, seconds);
    for (const thing of [...state.things]) meet(state, thing, seconds);
    state.things = state.things.filter((thing) => thing.away > -260);
    state.hint = hintFor(state);
  },
};

function jumpAndDuck(state: FleeState, jump: boolean, duck: boolean, seconds: number) {
  state.wish = jump ? settings.wishSeconds : Math.max(0, state.wish - seconds);
  state.ducking = duck && state.height === 0 ? settings.duckSeconds : Math.max(0, state.ducking - seconds);
  if (state.wish > 0 && state.height === 0 && !duck) {
    state.wish = state.ducking = 0;
    state.rising = settings.jumpSpeed;
    emit(state, { sound: 'jump' });
  }
  if (state.height === 0 && state.rising <= 0) return;
  state.height = Math.max(0, state.height + state.rising * seconds);
  state.rising -= settings.gravity * seconds;
  if (state.height > 0) return;
  state.rising = 0;
  emit(state, { sound: 'step' });
}

/** Moves one thing towards him and looks what happens when he reaches it. */
function meet(state: FleeState, thing: Thing, seconds: number) {
  thing.away -= state.speed * seconds;
  if (thing.passed || thing.away > 0) return;
  thing.passed = true;
  if (thing.kind === 'corner') {
    stumble(state);
    return turn(state, thing);
  }
  if (thing.kind === 'door') {
    state.stars = state.stumbles <= settings.threeStarsUpTo ? 3 : state.stumbles <= settings.twoStarsUpTo ? 2 : 1;
    state.done = true;
    emit(state, { sound: 'success' });
    return tell(state, 'ending');
  }
  if (thing.kind === 'light') {
    if (thing.lanes[0] !== state.lane) return;
    state.score += settings.lightPoints;
    return emit(state, { sound: 'tick', x: 480 + state.lane * LANE, y: GROUND - 90, text: `+${settings.lightPoints}` });
  }
  const safe = { jars: !thing.lanes.includes(state.lane), bench: state.height > settings.neededHeight, cloth: state.ducking > 0 }[thing.kind];
  if (safe) reward(state);
  // After a stumble he is safe for a moment, so that one mistake does not lead to the next.
  else if (state.stumbling === 0) stumble(state);
}

function reward(state: FleeState) {
  state.idle = 0;
  state.score += settings.points;
  emit(state, { sound: 'collect', x: 480 + state.lane * LANE, y: GROUND - 110, text: `+${settings.points}` });
}

function stumble(state: FleeState) {
  state.stumbling = settings.stumbleSeconds;
  state.stumbles++;
  state.score = Math.max(0, state.score - settings.stumbleCosts);
  emit(state, { sound: 'retry', x: 480 + state.lane * LANE, y: GROUND, effect: 'dust', type: 'stumble' });
}

function turn(state: FleeState, corner: Thing) {
  if (!corner.passed) reward(state);
  state.turned = corner.side;
  state.sinceTurn = 0;
  state.corridor++;
  state.lane = state.x = 0;
  emit(state, { sound: 'whoosh' });
  fillCorridor(state);
}

const gap = (state: FleeState) => between(settings.speeds, late(state)) * between(settings.gapSeconds, late(state));
const first = (state: FleeState) => between(settings.speeds, late(state)) * settings.firstSeconds;
const lengthOf = (state: FleeState) => first(state) + gap(state) * (settings.thingsPerCorridor + 0.4);

/** The things of the next corridor, with a corner or, in the last one, the door at its end. */
function fillCorridor(state: FleeState) {
  const { random, corridor } = state;
  const side = random() < 0.5 ? -1 : 1;
  const add = (kind: Kind, away: number, lanes: number[] = []) => state.things.push({ kind, away, lanes, side, passed: false });
  state.things = [];
  // The first corridor shows each kind once. Later no kind comes twice in a row.
  const known: Kind[] = ['jars', 'bench', 'cloth', 'jars'];
  let before: Kind | undefined;
  for (let i = 0; i < settings.thingsPerCorridor; i++) {
    const others = (['jars', 'bench', 'cloth'] as const).filter((kind) => kind !== before);
    const kind = corridor === 0 ? known[i % known.length] : others[Math.floor(random() * others.length)];
    const away = first(state) + i * gap(state);
    // Two of the three lanes are blocked by jars; the light shows the free one.
    const free = Math.floor(random() * 3) - 1;
    for (const step of [0.45, 0.32, 0.19]) add('light', away - gap(state) * step, [free]);
    add(kind, away, kind !== 'jars' ? [] : corridor === 0 && i === 0 ? [0] : [-1, 0, 1].filter((lane) => lane !== free));
    before = kind;
  }
  if (corridor === 0) state.things.filter((thing) => thing.kind === 'light').slice(0, 3).forEach((light) => (light.lanes = [1]));
  add(corridor === settings.corridors - 1 ? 'door' : 'corner', lengthOf(state));
}

function hintFor(state: FleeState): FleeState['hint'] {
  if (state.corridor > 1 && !state.help) return null;
  const near = state.things.find((thing) => !thing.passed && thing.kind !== 'light' && thing.away < state.speed * 1.1);
  if (near?.kind === 'corner') return { key: near.side < 0 ? 'hint.left' : 'hint.right' };
  if (near?.kind === 'bench') return { key: 'hint.jump', button: 'a' };
  if (near?.kind === 'cloth') return { key: 'hint.duck', button: 'b' };
  return near?.kind === 'jars' && near.lanes.includes(state.lane) ? { key: 'hint.dodge' } : null;
}
