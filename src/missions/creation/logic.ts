import { clamp, distance, emit, nearest, tell, waitPoints, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

interface Point {
  x: number;
  y: number;
}

/** What comes on which day, in the order of Genesis 1. */
export const DAYS = [
  { key: 'day.light' },
  { key: 'day.sky' },
  { key: 'day.land' },
  { key: 'day.lights' },
  { key: 'day.sea' },
  { key: 'day.animals' },
];
export const LEDGE = 470;
export const STAND = 480;
const SLOTS = [130, 300, 660, 830];

export interface Piece extends Point {
  /** Index in DAYS */
  day: number;
  home: Point;
}

export interface Animal extends Point {
  kind: string;
  goal: Point;
  rest: number;
  facing: number;
  moving: boolean;
  greeted: boolean;
}

export interface CreationState extends BaseState {
  child: Point & { facing: number; moving: boolean; lift: number; rising: number };
  /** Finished days. */
  days: number;
  /** From 0 to 1 while a new part of the picture comes alive, otherwise null. */
  growing: number | null;
  pieces: Piece[];
  held: Piece | null;
  firstTry: boolean;
  animals: Animal[];
  greeting: number;
}

export const logic: Logic<CreationState> = {
  progress: (state) => state.greeting > 0 ? 0.8 + 0.2 * (state.animals.filter((animal) => animal.greeted).length / state.animals.length) : ((state.days + (state.growing ?? 0)) / DAYS.length) * 0.8,

  create(base, demo) {
    const state: CreationState = {
      ...base,
      child: { x: 400, y: LEDGE, facing: 1, moving: false, lift: 0, rising: 0 },
      days: 0,
      growing: null,
      pieces: [],
      held: null,
      firstTry: true,
      animals: [],
      greeting: 0,
    };
    offer(state);
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { child } = state;
    if (state.greeting > 0) return greet(state, input, seconds);
    child.moving = input.x !== 0;
    if (input.x) child.facing = input.x;
    child.x = clamp(child.x + input.x * settings.speed * seconds, 40, 920);
    if (input.y < 0 && child.lift === 0) {
      child.rising = settings.jump;
      emit(state, { sound: 'jump' });
    }
    child.rising -= settings.gravity * seconds;
    child.lift = Math.max(0, child.lift + child.rising * seconds);

    if (state.growing !== null) return grow(state, seconds);
    state.pieces.forEach((piece) => floatHome(state, piece, seconds));
    const { held } = state;
    const near = nearest(child, state.pieces.filter((piece) => Math.abs(piece.x - child.x) < settings.touch));
    const atStand = Math.abs(child.x - STAND) < settings.touch;
    if (held) {
      Object.assign(held, { x: child.x, y: child.y - child.lift - 100 });
      if (input.bHit) letGo(state, 'back');
      else if (input.aHit && atStand) put(state, held);
    } else if (input.aHit && near) {
      state.held = near;
      emit(state, { sound: 'collect', x: near.x, y: near.y, effect: 'sparkle' });
    }
    state.hint = state.held
      ? atStand ? { key: 'hint.put', button: 'a' } : { key: 'hint.carry' }
      : near ? { key: 'hint.take', button: 'a' } : { key: 'hint.next' };
  },
};

/** New pieces to choose from: two at first, three from the third day on. */
function offer(state: CreationState) {
  const others = DAYS.map((_, day) => day).filter((day) => day !== state.days);
  // Pieces that are still to come first, so that the choice stays interesting.
  const later = others.filter((day) => day > state.days);
  const wrong: number[] = [];
  while (wrong.length < (state.days < 2 ? 1 : 2)) {
    const from = later.length ? later : others.filter((day) => !wrong.includes(day));
    wrong.push(from.splice(Math.floor(state.random() * from.length), 1)[0]);
  }
  const slots = [...SLOTS];
  state.pieces = [state.days, ...wrong].map((day) => {
    const home = { x: slots.splice(Math.floor(state.random() * slots.length), 1)[0], y: 352 };
    return { day, x: home.x, y: home.y, home };
  });
  state.firstTry = true;
}

function floatHome(state: CreationState, piece: Piece, seconds: number) {
  if (piece === state.held) return;
  const left = distance(piece, piece.home);
  if (left > 1) walk(piece, { x: piece.home.x - piece.x, y: piece.home.y - piece.y }, Math.min(left, 320 * seconds));
}

function letGo(state: CreationState, sound: string) {
  state.held = null;
  emit(state, { sound });
}

function put(state: CreationState, piece: Piece) {
  if (piece.day !== state.days) {
    state.firstTry = false;
    return letGo(state, 'retry');
  }
  const points = settings.dayPoints + (state.firstTry ? settings.firstTryPoints : 0);
  state.score += points;
  state.idle = 0;
  state.held = null;
  state.pieces = [];
  state.growing = 0;
  state.hint = DAYS[state.days];
  emit(state, { sound: 'success', type: 'grow', x: STAND, y: 380, effect: 'sparkle', text: `+${points}` });
}

function grow(state: CreationState, seconds: number) {
  state.growing! += seconds / settings.growSeconds;
  state.idle = 0;
  if (state.growing! < 1) return;
  state.growing = null;
  state.days++;
  if (state.days < DAYS.length) return offer(state);
  // The whole picture is there: the child walks into it.
  state.greeting = settings.greetSeconds;
  state.child.lift = 0;
  const kinds = ['elephant', 'sheep', 'gazelle', 'lion', 'rabbit', 'horse', 'rabbit'];
  state.animals = kinds.map((kind, i) => {
    const spot = { x: 110 + i * 125, y: 395 + ((i * 53) % 100) };
    return { kind, ...spot, goal: spot, rest: 2 + i * 0.4, facing: i % 2 ? 1 : -1, moving: false, greeted: false };
  });
  tell(state, 'walk', 6);
}

function greet(state: CreationState, input: Parameters<typeof logic.step>[1], seconds: number) {
  const { child } = state;
  child.moving = input.x !== 0 || input.y !== 0;
  if (input.x) child.facing = input.x;
  walk(child, input, settings.speed * seconds);
  child.x = clamp(child.x, 40, 920);
  child.y = clamp(child.y, 380, 510);
  if (input.bHit) emit(state, { sound: 'whoosh', type: 'call', x: child.x, y: child.y - 50 });
  for (const animal of state.animals) {
    if (input.bHit && !animal.greeted && distance(animal, child) < settings.callReach) {
      const side = Math.sign(animal.x - child.x) || 1;
      Object.assign(animal, { goal: { x: clamp(child.x + side * 74, 50, 910), y: child.y }, rest: 0 });
    }
    wander(state, animal, seconds);
  }
  const friend = nearest(child, state.animals.filter((animal) => !animal.greeted && distance(animal, child) < settings.greetReach));
  if (input.aHit && friend) {
    Object.assign(friend, { greeted: true, rest: 3, facing: Math.sign(child.x - friend.x) || 1 });
    state.score += settings.greetPoints;
    state.idle = 0;
    emit(state, { sound: friend.kind === 'elephant' || friend.kind === 'sheep' ? friend.kind : 'collect', type: 'greet', x: friend.x, y: friend.y - 60, effect: 'heart', text: `+${settings.greetPoints}` });
  }
  state.hint = friend ? { key: 'hint.greet', button: 'a' } : { key: 'hint.call', button: 'b' };
  state.greeting -= seconds;
  if (state.greeting > 0 && state.animals.some((animal) => !animal.greeted)) return;
  const stars = state.score >= settings.threeStarsFrom ? 3 : 2;
  state.stars = stars;
  state.score += waitPoints(settings.timePoints, state.time, settings.seconds);
  state.done = true;
  state.hint = null;
  tell(state, 'ending', 10);
}

function wander(state: CreationState, animal: Animal, seconds: number) {
  animal.rest -= seconds;
  const left = distance(animal, animal.goal);
  animal.moving = animal.rest <= 0 && left > 3;
  if (animal.moving) {
    if (Math.abs(animal.goal.x - animal.x) > 2) animal.facing = Math.sign(animal.goal.x - animal.x);
    walk(animal, { x: animal.goal.x - animal.x, y: animal.goal.y - animal.y }, Math.min(left, settings.animalSpeed * seconds));
  } else if (animal.rest <= 0) {
    animal.rest = 2 + state.random() * 4;
    animal.goal = { x: clamp(animal.x + (state.random() - 0.5) * 200, 60, 900), y: 385 + state.random() * 115 };
  }
}
