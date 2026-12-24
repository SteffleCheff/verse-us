import { clamp, distance, emit, nearest, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

interface Point {
  x: number;
  y: number;
}

/** The three places from Exodus 8:3. "seat" is how high the frogs sit there. */
export const PLACES = [
  { name: 'bed', x: 160, y: 366, seat: 50 },
  { name: 'trough', x: 480, y: 462, seat: 44 },
  { name: 'oven', x: 806, y: 366, seat: 44 },
];
const DOORS = [
  { x: 232, y: 226 },
  { x: 728, y: 226 },
  { x: -20, y: 470 },
  { x: 980, y: 470 },
];

export interface Frog extends Point {
  /** Index in PLACES */
  goal: number;
  big: boolean;
  /** Sweeps that are still needed. */
  strength: number;
  mode: 'coming' | 'sitting' | 'leaving';
  /** Seconds of rest before the next hop. */
  rest: number;
  /** From 0 to 1 during a hop, otherwise null. */
  hop: number | null;
  from: Point;
  to: Point;
  facing: number;
}

export interface FrogsState extends BaseState {
  servant: Point & { facing: number; moving: boolean; sweeping: number };
  frogs: Frog[];
  nextFrog: number;
  cover: { place: number; left: number } | null;
  coverPause: number;
  /** Frogs that sat on a place, added up over all seconds. */
  trouble: number;
}

export const logic: Logic<FrogsState> = {
  progress: (state) => state.time / settings.seconds,

  create(base, demo) {
    const state: FrogsState = {
      ...base,
      servant: { x: 480, y: 330, facing: 1, moving: false, sweeping: 0 },
      frogs: [],
      nextFrog: 0.5,
      cover: null,
      coverPause: 0,
      trouble: 0,
    };
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { servant } = state;
    servant.moving = input.x !== 0 || input.y !== 0;
    if (input.x) servant.facing = input.x;
    walk(servant, input, settings.speed * seconds);
    servant.x = clamp(servant.x, 40, 920);
    servant.y = clamp(servant.y, 262, 510);
    servant.sweeping = Math.max(0, servant.sweeping - seconds);

    bringFrogs(state, seconds);
    state.frogs.forEach((frog) => moveFrog(state, frog, seconds));
    state.frogs = state.frogs.filter((frog) => frog.mode !== 'leaving' || (frog.x > -40 && frog.x < 1000 && frog.y > 215));
    const sitting = state.frogs.filter((frog) => frog.mode === 'sitting').length;
    state.trouble += sitting * seconds;

    if (input.aHit && servant.sweeping === 0) sweep(state);
    layCloth(state, input.bHit, seconds);
    giveHint(state, sitting);

    if (state.time < settings.seconds) return;
    const average = state.trouble / settings.seconds;
    state.stars = average < settings.threeStarsBelow ? 3 : average < settings.twoStarsBelow ? 2 : 1;
    state.done = true;
    state.hint = null;
    emit(state, { sound: 'success', type: 'morning' });
    tell(state, 'ending', 11);
  },
};

const along = (state: FrogsState, [from, to]: number[]) => from + (to - from) * Math.min(1, state.time / settings.seconds);
const covered = (state: FrogsState, place: number) => state.cover?.place === place;

function bringFrogs(state: FrogsState, seconds: number) {
  state.nextFrog -= seconds;
  if (state.nextFrog > 0) return;
  state.nextFrog = along(state, settings.spawnSeconds) * (0.75 + state.random() * 0.5);
  // From the sides only later, when the child is used to the doors.
  const door = DOORS[Math.floor(state.random() * (state.time < 20 ? 2 : 4))];
  const big = state.time > settings.bigFrom && state.random() < settings.bigChance;
  const spot = { x: door.x + (state.random() - 0.5) * 50, y: door.y };
  state.frogs.push({ ...spot, goal: Math.floor(state.random() * 3), big, strength: big ? 2 : 1, mode: 'coming', rest: 0.2, hop: null, from: spot, to: spot, facing: 1 });
  if (state.random() < 0.6) emit(state, { sound: 'frog' });
}

function moveFrog(state: FrogsState, frog: Frog, seconds: number) {
  if (frog.hop !== null) {
    frog.hop += seconds / settings.hopSeconds;
    const part = Math.min(1, frog.hop);
    frog.x = frog.from.x + (frog.to.x - frog.from.x) * part;
    frog.y = frog.from.y + (frog.to.y - frog.from.y) * part;
    if (part < 1) return;
    frog.hop = null;
    frog.rest = (frog.mode === 'leaving' ? 0.06 : along(state, settings.restSeconds)) * (frog.big ? 1.4 : 1);
    return;
  }
  if (frog.mode === 'sitting') return;
  frog.rest -= seconds;
  if (frog.rest > 0) return;
  if (frog.mode === 'leaving') return leap(frog, nearest(frog, DOORS.map((door) => ({ x: door.x < 0 ? -60 : door.x > 960 ? 1020 : door.x, y: door.y - 30 })))!, 120, 0);

  const place = PLACES[frog.goal];
  const taken = state.frogs.filter((other) => other.mode === 'sitting' && other.goal === frog.goal).length;
  if (distance(frog, place) > 66) return leap(frog, place, settings.hop, (state.random() - 0.5) * 0.7);
  if (covered(state, frog.goal) || taken >= settings.seats) {
    // No room here: on to the next place.
    if (covered(state, frog.goal)) scoreFor(state, frog, settings.coverPoints);
    frog.goal = (frog.goal + 1 + Math.floor(state.random() * 2)) % 3;
    frog.rest = 0.5;
    return;
  }
  const seat = [0, 1, 2, 3].find((i) => !state.frogs.some((other) => other.mode === 'sitting' && other.goal === frog.goal && other.to.x === place.x - 54 + i * 36))!;
  frog.mode = 'sitting';
  Object.assign(frog, { from: { x: frog.x, y: frog.y }, to: { x: place.x - 54 + seat * 36, y: place.y - place.seat }, hop: 0 });
  emit(state, { sound: 'frog', type: 'landed' });
}

function leap(frog: Frog, goal: Point, length: number, bend: number) {
  const left = distance(frog, goal);
  const angle = Math.atan2(goal.y - frog.y, goal.x - frog.x) + bend;
  const step = Math.min(left, length);
  frog.from = { x: frog.x, y: frog.y };
  frog.to = { x: frog.x + Math.cos(angle) * step, y: frog.y + Math.sin(angle) * step };
  frog.hop = 0;
  if (Math.abs(goal.x - frog.x) > 4) frog.facing = Math.sign(goal.x - frog.x);
}

function scoreFor(state: FrogsState, frog: Frog, points: number) {
  state.score += points;
  state.idle = 0;
  emit(state, { x: frog.x, y: frog.y - 40, text: `+${points}` });
}

/** The broom only chases the frogs: they hop back out of the door. */
function sweep(state: FrogsState) {
  const { servant } = state;
  servant.sweeping = settings.sweepSeconds;
  emit(state, { sound: 'whoosh', type: 'sweep' });
  for (const frog of state.frogs) {
    const place = PLACES[frog.goal];
    // Beside the bed, the broom reaches every frog on the bed.
    const reached = frog.mode === 'sitting' ? atPlace(state, place) : distance(servant, frog) < settings.sweepReach;
    if (frog.mode === 'leaving' || !reached) continue;
    frog.strength--;
    if (frog.strength > 0) {
      emit(state, { sound: 'frog', x: frog.x, y: frog.y, effect: 'dust' });
      continue;
    }
    if (frog.mode === 'sitting') Object.assign(frog, { y: place.y + 10 });
    Object.assign(frog, { mode: 'leaving', hop: null, rest: 0 });
    scoreFor(state, frog, frog.big ? settings.bigPoints : settings.sweepPoints);
    emit(state, { sound: 'jump' });
  }
}

function layCloth(state: FrogsState, pressed: boolean, seconds: number) {
  state.coverPause = Math.max(0, state.coverPause - seconds);
  if (state.cover) {
    state.cover.left -= seconds;
    if (state.cover.left > 0) return;
    state.cover = null;
    state.coverPause = settings.coverPause;
    return;
  }
  const place = placeNear(state);
  if (!pressed || state.coverPause > 0 || place < 0) return;
  if (state.frogs.some((frog) => frog.mode === 'sitting' && frog.goal === place)) return emit(state, { sound: 'no' });
  state.cover = { place, left: settings.coverSeconds };
  emit(state, { sound: 'rustle', x: PLACES[place].x, y: PLACES[place].y - 40, effect: 'sparkle' });
}

const atPlace = (state: FrogsState, place: Point) => distance(place, state.servant) < 110;
export const placeNear = (state: FrogsState) => PLACES.findIndex((place) => atPlace(state, place));

function giveHint(state: FrogsState, sitting: number) {
  const { servant, frogs } = state;
  const close = frogs.some((frog) => frog.mode !== 'leaving' && distance(frog, servant) < settings.sweepReach);
  const place = placeNear(state);
  const free = !frogs.some((frog) => frog.mode === 'sitting' && frog.goal === place);
  state.hint = null;
  if (state.time < 25 && close) state.hint = { key: 'hint.sweep', button: 'a' };
  else if (state.time < 40 && place >= 0 && free && !state.cover && state.coverPause === 0) state.hint = { key: 'hint.cover', button: 'b' };
  else if (sitting > 3) state.hint = { key: 'hint.places' };
}
