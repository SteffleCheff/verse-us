import { clamp, distance, emit, nearest, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export type Size = 'small' | 'medium' | 'large';
export interface Jar {
  x: number;
  y: number;
  size: Size;
  /** 0 is empty, 1 is up to the rim. A little more runs over. */
  level: number;
  /** The jar is full enough and nobody pours any more. */
  full: boolean;
  /** Where the jar is. "home" is the place for full jars. */
  at: 'waiting' | 'child' | 'mother' | 'brother' | 'home';
}

export interface OilState extends BaseState {
  child: { x: number; y: number; facing: number; moving: boolean };
  brother: { x: number; y: number; facing: number; moving: boolean };
  jars: Jar[];
  pouring: boolean;
}

/** Where the mother pours. */
export const POUR = { x: 500, y: 372 };
const REST = { x: 640, y: 318 };
const SIZES: Size[] = ['small', 'medium', 'large', 'medium', 'small', 'large', 'small', 'medium'];
const WAITING = SIZES.map((_, i) => ({ x: 92 + (i % 4) * 62 + (i > 3 ? 26 : 0), y: i > 3 ? 446 : 372 }));
/** The places for full jars, also used by the view. */
export const HOME = SIZES.map((_, i) => ({ x: 716 + (i % 4) * 58 - (i > 3 ? 20 : 0), y: i > 3 ? 446 : 372 }));

const held = (state: OilState, who: Jar['at']) => state.jars.find((jar) => jar.at === who);
const homeCount = (state: OilState) => state.jars.filter((jar) => jar.at === 'home').length;

function bringHome(state: OilState, jar: Jar) {
  Object.assign(jar, HOME[homeCount(state)], { at: 'home' });
  state.score += settings.points;
  state.idle = 0;
  emit(state, { sound: 'success', x: jar.x, y: jar.y - 30, effect: 'sparkle', text: `+${settings.points}` });
  if (state.jars.some(({ at }) => at !== 'home')) return;
  // No empty jar is left, so the oil stops.
  state.stars = 3;
  state.done = true;
  tell(state, 'ending', 9);
}

/** The oil never runs out while there is a jar. It rises as long as A is held. */
function pour(state: OilState, jar: Jar, holding: boolean, seconds: number) {
  if (jar.full) return;
  const before = jar.level;
  if (holding && jar.level < settings.drip) {
    state.pouring = true;
    state.idle = 0;
    jar.level += seconds / settings.seconds[jar.size];
    if (before < 1 && jar.level >= 1) emit(state, { sound: 'star', type: 'rim', x: jar.x, y: jar.y - 40 });
    if (jar.level < settings.drip) return;
    emit(state, { sound: 'splash', x: jar.x, y: jar.y - 40, effect: 'splash' });
  }
  if (jar.level < settings.enough) return;
  jar.full = true;
  state.pouring = false;
  if (jar.level >= settings.drip) return;
  // The nearer to the rim, the better.
  const exact = Math.round(settings.exactPoints * (1 - Math.abs(1 - jar.level) / (1 - settings.enough + 0.02)));
  state.score += exact;
  emit(state, { sound: 'collect', x: jar.x, y: jar.y - 50, effect: 'sparkle', text: `+${exact}` });
}

function moveBrother(state: OilState, seconds: number) {
  const { brother } = state;
  const jar = held(state, 'brother');
  const goal = !jar ? REST : jar.x === POUR.x && jar.y === POUR.y ? { x: POUR.x + 44, y: POUR.y } : HOME[homeCount(state)];
  const away = distance(brother, goal);
  brother.moving = away > 4;
  if (brother.moving) {
    if (Math.abs(goal.x - brother.x) > 4) brother.facing = goal.x > brother.x ? 1 : -1;
    const step = Math.min(away, settings.brotherSpeed * seconds);
    brother.x += ((goal.x - brother.x) / away) * step;
    brother.y += ((goal.y - brother.y) / away) * step;
  }
  if (!jar) return;
  if (goal.y === POUR.y && goal.x === POUR.x + 44 && brother.moving) return;
  if (jar.x === POUR.x && jar.y === POUR.y) Object.assign(jar, { x: brother.x, y: brother.y });
  else if (!brother.moving) bringHome(state, jar);
  else Object.assign(jar, { x: brother.x, y: brother.y });
}

export const logic: Logic<OilState> = {
  progress: (state) => state.jars.filter(({ at }) => at === 'home').length / state.jars.length,

  create(base, demo) {
    const state: OilState = {
      ...base,
      child: { x: 330, y: 420, facing: -1, moving: false },
      brother: { ...REST, facing: -1, moving: false },
      jars: SIZES.map((size, i) => ({ ...WAITING[i], size, level: 0, full: false, at: 'waiting' })),
      pouring: false,
    };
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    const { child } = state;
    const atMother = held(state, 'mother');
    const nearMother = distance(child, POUR) < settings.reach + 20;
    state.pouring = false;
    child.moving = input.x !== 0 || input.y !== 0;
    if (input.x) child.facing = input.x;
    walk(child, input, settings.speed * seconds);
    child.x = clamp(child.x, 40, 920);
    child.y = clamp(child.y, 316, 470);

    const mine = held(state, 'child');
    const empty = nearest(child, state.jars.filter(({ at }) => at === 'waiting'));
    const nearEmpty = empty && distance(child, empty) < settings.reach;
    const nearHome = child.x > HOME[4].x - 50;

    if (atMother) pour(state, atMother, nearMother && !mine && input.a, seconds);

    if (mine) {
      Object.assign(mine, { x: child.x, y: child.y });
      const free = !mine.full && nearMother && !atMother;
      state.hint = mine.full ? { key: 'hint.home', button: nearHome ? 'a' : undefined } : { key: free ? 'hint.put' : atMother ? 'hint.wait' : 'hint.mother', button: free ? 'a' : undefined };
      if (!input.aHit) return void moveBrother(state, seconds);
      if (free) {
        Object.assign(mine, { ...POUR, at: 'mother' });
        state.idle = 0;
        emit(state, { sound: 'wood', x: POUR.x, y: POUR.y, effect: 'dust' });
      } else if (mine.full && nearHome) bringHome(state, mine);
    } else {
      const canTake = atMother?.full && nearMother;
      if (atMother && !atMother.full) state.hint = nearMother ? { key: 'hint.pour', button: 'a' } : { key: 'hint.mother' };
      else if (atMother) state.hint = { key: 'hint.brother', button: 'b' };
      else state.hint = empty ? { key: nearEmpty ? 'hint.take' : 'hint.jars', button: nearEmpty ? 'a' : undefined } : null;
      const wanted = canTake ? atMother : nearEmpty && !atMother ? empty : undefined;
      if (input.aHit && wanted) {
        wanted.at = 'child';
        state.idle = 0;
        emit(state, { sound: 'collect', x: child.x, y: child.y - 40 });
      }
    }
    if (input.bHit) {
      const ready = atMother?.at === 'mother' && atMother.full && !held(state, 'brother');
      if (ready) atMother.at = 'brother';
      state.idle = ready ? 0 : state.idle;
      emit(state, { sound: 'whoosh', type: 'call', x: child.x, y: child.y - 70, effect: ready ? 'heart' : undefined });
    }
    moveBrother(state, seconds);
  },
};
