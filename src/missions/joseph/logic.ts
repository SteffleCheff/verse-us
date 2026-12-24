import { clamp, distance, emit, nearest, tell, waitPoints, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

interface Point {
  x: number;
  y: number;
}
export interface Family extends Point {
  /** Where they stop and wait. */
  goal: Point;
  fed: boolean;
  look: number;
}

export interface JosephState extends BaseState {
  joseph: Point & { facing: number; moving: boolean };
  /** 0 to 6 are the good years, 7 to 13 the years of famine. */
  year: number;
  clock: number;
  sheaves: Point[];
  carried: number;
  stock: number;
  families: Family[];
  fed: number;
  /** He runs when he is called. */
  servant: Point & { facing: number; moving: boolean; carried: number; phase: 'waiting' | 'out' | 'back' };
}

export const GRANARY = { x: 800, y: 372 };
const REST = { x: 884, y: 400 };
export const YEARS = settings.goodYears + settings.families.length;
export const ALL = settings.families.reduce((sum, one) => sum + one, 0);
export const isGood = (state: Pick<JosephState, 'year'>) => state.year < settings.goodYears;
export const waiting = (state: JosephState) => state.families.filter((family) => !family.fed);

export const logic: Logic<JosephState> = {
  progress: (state) => (state.year + state.clock / (isGood(state) ? settings.goodSeconds : settings.hungrySeconds)) / YEARS,

  create(base, demo) {
    const state: JosephState = {
      ...base,
      joseph: { x: 620, y: 420, facing: -1, moving: false },
      year: 0,
      clock: 0,
      sheaves: [],
      carried: 0,
      stock: 0,
      families: [],
      fed: 0,
      servant: { ...REST, facing: -1, moving: false, carried: 0, phase: 'waiting' },
    };
    // The demo shows both halves: it starts in the last good year.
    if (demo) Object.assign(state, { year: 5, stock: 9 });
    else tell(state, 'intro', 11);
    harvest(state);
    return state;
  },

  step(state, input, seconds) {
    const { joseph } = state;
    joseph.moving = input.x !== 0 || input.y !== 0;
    if (input.x) joseph.facing = input.x;
    walk(joseph, input, settings.speed * seconds);
    joseph.x = clamp(joseph.x, 40, 920);
    joseph.y = clamp(joseph.y, 330, 490);
    if (isGood(state)) store(state, input.aHit);
    else share(state, input.aHit, seconds);
    if (input.bHit && state.servant.phase === 'waiting') {
      state.servant.phase = 'out';
      emit(state, { sound: 'whoosh', type: 'call', x: joseph.x, y: joseph.y - 70 });
    }
    moveServant(state, seconds);
    state.clock += seconds;
    // A year is over early when nothing is left to do.
    const ready = state.clock > 2 && state.servant.phase === 'waiting' && (isGood(state) ? !state.sheaves.length && !state.carried : !waiting(state).length);
    if (ready || state.clock >= (isGood(state) ? settings.goodSeconds : settings.hungrySeconds)) nextYear(state);
  },
};

const atGranary = (state: JosephState) => distance(state.joseph, GRANARY) < settings.reach + 24;

function harvest(state: JosephState) {
  state.sheaves = Array.from({ length: settings.sheaves }, (_, i) => ({ x: 60 + i * 72 + state.random() * 40, y: 340 + state.random() * 130 }));
}

function putAway(state: JosephState, amount: number) {
  state.stock += amount;
  state.score += amount * settings.storePoints;
  state.idle = 0;
  emit(state, { sound: 'collect', type: 'stored', x: GRANARY.x, y: GRANARY.y - 130, effect: 'sparkle', text: `+${amount * settings.storePoints}` });
}

/** The good years: everything that is not stored is gone when the year is over. */
function store(state: JosephState, pressed: boolean) {
  const { joseph, carried } = state;
  const sheaf = nearest(joseph, state.sheaves);
  const near = sheaf && carried < settings.carry && distance(joseph, sheaf) < settings.reach;
  const home = carried > 0 && atGranary(state);
  if (home) state.hint = { key: 'hint.store', button: 'a' };
  else if (near) state.hint = { key: 'hint.take', button: 'a' };
  else state.hint = { key: carried ? 'hint.home' : 'hint.field' };
  if (!pressed) return;
  if (home) {
    state.carried = 0;
    putAway(state, carried);
  } else if (near) {
    state.sheaves = state.sheaves.filter((other) => other !== sheaf);
    state.carried++;
    state.idle = 0;
    emit(state, { sound: 'rustle', x: sheaf.x, y: sheaf.y - 20, effect: 'dust' });
  }
}

function feed(state: JosephState, family: Family) {
  const points = settings.fedPoints + waitPoints(settings.quickPoints, state.clock, settings.hungrySeconds);
  family.fed = true;
  family.goal = { x: -80, y: family.y };
  state.fed++;
  state.score += points;
  state.idle = 0;
  emit(state, { sound: 'success', type: 'fed', x: family.x, y: family.y - 60, effect: 'heart', text: `+${points}` });
}

/** The years of famine: now the same grain goes from the granary to the people. */
function share(state: JosephState, pressed: boolean, seconds: number) {
  const { joseph, carried, stock } = state;
  for (const family of state.families) {
    const left = distance(family, family.goal);
    const step = Math.min(left, 260 * seconds);
    if (left > 1) Object.assign(family, { x: family.x + ((family.goal.x - family.x) / left) * step, y: family.y + ((family.goal.y - family.y) / left) * step });
  }
  const family = nearest(joseph, waiting(state));
  const near = family && carried > 0 && distance(joseph, family) < settings.reach;
  const fetch = !near && stock > 0 && carried < settings.carry && atGranary(state);
  if (near) state.hint = { key: 'hint.give', button: 'a' };
  else if (fetch) state.hint = { key: 'hint.fetch', button: 'a' };
  else if (carried) state.hint = { key: family ? 'hint.people' : 'hint.nobody' };
  else state.hint = { key: stock ? 'hint.granary' : 'hint.empty' };
  if (!pressed) return;
  if (near) {
    state.carried--;
    feed(state, family);
  } else if (fetch) {
    state.carried = Math.min(settings.carry, carried + stock);
    state.stock -= state.carried - carried;
    state.idle = 0;
    emit(state, { sound: 'wood', type: 'opened', x: GRANARY.x, y: GRANARY.y - 60, effect: 'dust' });
  }
}

/** The servant does the same work as Joseph, one way for each call. */
function moveServant(state: JosephState, seconds: number) {
  const { servant } = state;
  servant.moving = servant.phase !== 'waiting';
  if (!servant.moving) return;
  const good = isGood(state);
  if (!good && servant.phase === 'out' && !servant.carried) {
    if (!state.stock) return void (servant.phase = 'back');
    state.stock--;
    servant.carried = 1;
  }
  const goal = servant.phase === 'back' ? REST : nearest(servant, good ? state.sheaves : waiting(state));
  if (!goal) return void (servant.phase = 'back');
  const left = distance(servant, goal);
  const step = Math.min(left, settings.servantSpeed * seconds);
  if (Math.abs(goal.x - servant.x) > 2) servant.facing = Math.sign(goal.x - servant.x);
  if (left > 24) {
    servant.x += ((goal.x - servant.x) / left) * step;
    servant.y += ((goal.y - servant.y) / left) * step;
    return;
  }
  if (servant.phase === 'back') {
    if (good && servant.carried) putAway(state, servant.carried);
    else state.stock += servant.carried;
    Object.assign(servant, REST, { carried: 0, phase: 'waiting' });
  } else if (good) {
    state.sheaves = state.sheaves.filter((sheaf) => sheaf !== goal);
    if (++servant.carried >= settings.servantCarry) servant.phase = 'back';
  } else {
    servant.carried = 0;
    servant.phase = 'back';
    feed(state, goal as Family);
  }
}

function nextYear(state: JosephState) {
  state.clock = 0;
  state.year++;
  emit(state, { sound: 'turn', type: 'year' });
  if (state.year === YEARS) {
    state.stars = state.fed >= settings.threeStarsFrom ? 3 : state.fed >= settings.twoStarsFrom ? 2 : 1;
    state.done = true;
    state.hint = null;
    return tell(state, state.fed >= settings.twoStarsFrom ? 'ending' : 'ending.little', 12);
  }
  if (isGood(state)) return harvest(state);
  state.sheaves = [];
  if (state.year === settings.goodYears) {
    // What he still carries is stored as well.
    state.stock += state.carried + state.servant.carried;
    state.carried = 0;
    Object.assign(state.servant, REST, { carried: 0, phase: 'waiting', moving: false });
    emit(state, { sound: 'rumble', type: 'famine' });
    tell(state, 'story.famine', 10);
  }
  const count = settings.families[state.year - settings.goodYears];
  state.families = Array.from({ length: count }, (_, i) => {
    const goal = { x: 90 + i * 104 + state.random() * 50, y: 350 + ((i * 2 + state.year) % 3) * 58 };
    return { x: goal.x - 420, y: goal.y, goal, fed: false, look: Math.floor(state.random() * 5) };
  });
}
