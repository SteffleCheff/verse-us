import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

/** In the order of the pictures "shadows" and "pictures". */
export const PEOPLE = ['noah', 'joshua', 'gideon', 'ruth', 'boaz', 'david', 'elijah', 'nehemiah', 'paul'];
export const DOORS = [152, 337, 522, 707, 892];
export const CLUES = 3;

export interface WhoState extends BaseState {
  child: { x: number; y: number; facing: number; moving: boolean };
  round: number;
  /** Index in PEOPLE for each house. */
  houses: number[];
  answer: number;
  clues: number;
  tried: number[];
  /** A door that is open at the moment. */
  open: { house: number; right: boolean; left: number } | null;
  /** The people that are asked for, one for each round. */
  asked: number[];
}

export const logic: Logic<WhoState> = {
  progress: (state) => state.round / settings.rounds,

  create(base, demo) {
    const state: WhoState = {
      ...base,
      child: { x: 480, y: 450, facing: 1, moving: false },
      round: 0,
      houses: [],
      answer: 0,
      clues: 1,
      tried: [],
      open: null,
      asked: shuffled(PEOPLE.map((_, i) => i), base.random).slice(0, settings.rounds),
    };
    startRound(state);
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { child, open } = state;
    if (open) {
      child.moving = false;
      state.hint = null;
      open.left -= seconds;
      if (open.left > 0) return;
      state.open = null;
      if (!open.right) return;
      state.round++;
      if (state.round < settings.rounds) return startRound(state);
      state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
      state.done = true;
      return tell(state, 'ending', 10);
    }
    child.moving = input.x !== 0 || input.y !== 0;
    if (input.x) child.facing = input.x;
    child.x = clamp(child.x + input.x * settings.speed * seconds, 40, 920);
    child.y = clamp(child.y + input.y * settings.speed * 0.6 * seconds, 418, 500);

    if (input.bHit) nextClue(state);
    const house = DOORS.findIndex((x) => Math.abs(x - child.x) < settings.reach);
    const closed = house >= 0 && !state.tried.includes(house);
    state.hint = closed ? { key: 'hint.knock', button: 'a' } : state.clues < CLUES ? { key: 'hint.clue', button: 'b' } : { key: 'hint.door' };
    if (input.aHit && closed) knock(state, house);
  },
};

function shuffled<T>(list: T[], random: () => number): T[] {
  const rest = [...list];
  return list.map(() => rest.splice(Math.floor(random() * rest.length), 1)[0]);
}

function startRound(state: WhoState) {
  state.answer = state.asked[state.round];
  const others = shuffled(PEOPLE.map((_, i) => i).filter((i) => i !== state.answer), state.random).slice(0, DOORS.length - 1);
  state.houses = shuffled([state.answer, ...others], state.random);
  state.clues = 1;
  state.tried = [];
  state.idle = 0;
  emit(state, { sound: 'turn', type: 'round' });
}

function nextClue(state: WhoState) {
  if (state.clues === CLUES) return emit(state, { sound: 'no' });
  state.clues++;
  emit(state, { sound: 'collect', type: 'clue' });
}

function knock(state: WhoState, house: number) {
  const right = state.houses[house] === state.answer;
  emit(state, { sound: 'knock' });
  state.open = { house, right, left: right ? settings.openSeconds : settings.wrongSeconds };
  if (!right) {
    state.tried.push(house);
    emit(state, { sound: 'retry', type: 'wrong' });
    return;
  }
  const points = Math.max(5, settings.points[state.clues - 1] - state.tried.length * settings.wrongCosts);
  state.score += points;
  state.idle = 0;
  emit(state, { sound: 'success', x: DOORS[house], y: 250, effect: 'sparkle', text: `+${points}` });
}
