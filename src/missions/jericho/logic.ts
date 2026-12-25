import { clamp, emit, mistake, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export const LAPS = 13;
const FIRST_OF_LAST_DAY = 6;
/** The order of the arrows in the picture "signs". */
export const TURNS = [
  { x: 1, y: 0 },
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
];

export interface Sign {
  /** Seconds after the start of the lap. */
  at: number;
  kind: 'step' | 'turn' | 'quiet';
  turn: number;
  result: 'open' | 'good' | 'missed';
}

export interface JerichoState extends BaseState {
  lap: number;
  phase: 'marching' | 'night' | 'waiting' | 'shouting' | 'falling';
  /** Seconds in this phase. */
  clock: number;
  beat: number;
  signs: Sign[];
  /** Successes and all signs so far, for the stars. */
  hits: number;
  count: number;
  signalAt: number;
  /** From 0 to 1 while B is held at the end. */
  shout: number;
  stick: { x: number; y: number };
  demo: boolean;
}

export const dayOf = (lap: number) => Math.min(lap, FIRST_OF_LAST_DAY) + 1;

export const logic: Logic<JerichoState> = {
  progress: (state) => state.lap / LAPS,

  create(base, demo) {
    const state: JerichoState = {
      ...base,
      lap: demo ? 3 : 0,
      phase: 'marching',
      clock: 0,
      beat: 1,
      signs: [],
      hits: 0,
      count: 0,
      signalAt: 0,
      shout: 0,
      stick: { x: 0, y: 0 },
      demo,
    };
    startLap(state);
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    const before = state.clock;
    state.clock += seconds;
    const pushed = (input.x !== state.stick.x || input.y !== state.stick.y) && (input.x !== 0 || input.y !== 0);
    state.stick = { x: input.x, y: input.y };
    if (state.phase === 'marching') return march(state, input, pushed, before);
    if (state.phase === 'night') {
      state.hint = null;
      if (state.clock > settings.nightSeconds) startLap(state);
      return;
    }
    if (state.phase === 'waiting') return wait(state, input);
    if (state.phase === 'shouting') return shout(state, input, seconds);
    if (state.clock < settings.fallSeconds) return;
    const share = state.hits / state.count;
    state.stars = share >= settings.threeStarsFrom ? 3 : share >= settings.twoStarsFrom ? 2 : 1;
    state.done = true;
    tell(state, 'ending', 10);
  },
};

function startLap(state: JerichoState) {
  const { lap, random } = state;
  const last = lap >= FIRST_OF_LAST_DAY;
  const along = last ? (lap - FIRST_OF_LAST_DAY) / 6 : lap / 5;
  const [from, to] = last ? [settings.beatSeventhDay, settings.beatLast] : [settings.beatFirst, settings.beatSixth];
  state.beat = from + (to - from) * along;
  state.phase = 'marching';
  state.clock = 0;
  state.signs = [];
  const beats = settings.quickLaps.includes(lap) ? settings.beatsShort : settings.beatsNormal;
  let before: Sign['kind'] = 'step';
  for (let i = 0; i < beats; i++) {
    const dice = random();
    // New signs come one after another: steps, then turns, then moments to be silent.
    let kind: Sign['kind'] = 'step';
    if (lap >= 1 && before === 'step' && dice < settings.turnChance) kind = 'turn';
    else if (lap >= 2 && before === 'step' && dice > 1 - settings.quietChance) kind = 'quiet';
    if (i === 3 && (lap === 1 || state.demo)) kind = 'turn';
    if (i === 4 && lap === 2) kind = 'quiet';
    const at = (i + 3) * state.beat;
    state.signs.push({ at, kind, turn: Math.floor(random() * 4), result: 'open' });
    if (lap >= 9 && kind === 'step' && random() < settings.extraChance) state.signs.push({ at: at + state.beat / 2, kind: 'step', turn: 0, result: 'open' });
    before = kind;
  }
  emit(state, { sound: 'horn', type: 'lap' });
}

function march(state: JerichoState, input: Parameters<typeof logic.step>[1], pushed: boolean, before: number) {
  const { clock, beat, signs } = state;
  if (Math.floor(clock / beat) !== Math.floor(before / beat)) emit(state, { sound: 'drum', type: 'beat' });
  if (input.bHit) tooEarly(state);

  const near = signs.find((sign) => sign.result === 'open' && Math.abs(sign.at - clock) <= settings.good);
  const turned = near?.kind === 'turn' && pushed && TURNS[near.turn].x === input.x && TURNS[near.turn].y === input.y;
  const stepped = near?.kind === 'step' && input.aHit;
  if (near && (turned || stepped)) {
    const perfect = Math.abs(near.at - clock) <= settings.perfect;
    judge(state, near, true, perfect ? settings.perfectPoints : settings.goodPoints);
    emit(state, { sound: perfect ? 'collect' : 'step', type: perfect ? 'perfect' : 'good' });
  } else if (near?.kind === 'quiet' && input.aHit) {
    judge(state, near, false);
    mistake(state);
    emit(state, { sound: 'no', type: 'stumble' });
  }
  for (const sign of signs) {
    if (sign.result !== 'open' || clock < sign.at + settings.good) continue;
    judge(state, sign, sign.kind === 'quiet', settings.goodPoints);
    if (sign.kind !== 'quiet') emit(state, { type: 'stumble' });
  }

  const next = signs.find((sign) => sign.result === 'open');
  const first = state.lap < 3 || state.help;
  state.hint = !first || !next ? null : next.kind === 'step' ? { key: 'hint.step', button: 'a' } : next.kind === 'turn' ? { key: 'hint.turn' } : { key: 'hint.quiet' };
  if (next || clock < signs[signs.length - 1].at + beat) return;
  endLap(state);
}

function judge(state: JerichoState, sign: Sign, good: boolean, points = 0) {
  sign.result = good ? 'good' : 'missed';
  state.count++;
  if (!good) return;
  state.hits++;
  state.idle = 0;
  state.score += points;
}

function endLap(state: JerichoState) {
  state.lap++;
  state.clock = 0;
  state.hint = null;
  if (state.lap === LAPS || state.demo) {
    state.phase = 'waiting';
    const [from, to] = settings.signalSeconds;
    state.signalAt = from + state.random() * (to - from);
    emit(state, { sound: 'horn', type: 'long' });
  } else if (state.lap <= FIRST_OF_LAST_DAY) state.phase = 'night';
  else startLap(state);
}

/** Shouting before Joshua's signal: a friend puts a finger to the lips. */
function tooEarly(state: JerichoState) {
  state.score = Math.max(0, state.score - settings.earlyCosts);
  state.count++;
  mistake(state);
  emit(state, { sound: 'no', type: 'early', text: `-${settings.earlyCosts}`, x: 130, y: 280 });
}

function wait(state: JerichoState, input: Parameters<typeof logic.step>[1]) {
  state.hint = { key: 'hint.wait' };
  if (input.bHit) tooEarly(state);
  if (state.clock < state.signalAt) return;
  state.phase = 'shouting';
  state.clock = 0;
  emit(state, { sound: 'horn', type: 'signal' });
}

function shout(state: JerichoState, input: Parameters<typeof logic.step>[1], seconds: number) {
  state.hint = { key: 'hint.shout', button: 'b' };
  state.shout = clamp(state.shout + (input.b ? seconds / settings.shoutSeconds : -seconds * 0.15), 0, 1);
  if (state.shout < 1) return;
  state.clock = 0;
  state.hint = null;
  if (state.demo) {
    // The demo does not show how the story ends.
    Object.assign(state, { shout: 0, lap: 3 });
    return startLap(state);
  }
  state.phase = 'falling';
  state.score += 20;
  state.idle = 0;
  emit(state, { sound: 'rumble', type: 'fall' });
}
