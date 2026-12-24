import { emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export const COLS = 16;
export const ROWS = 5;
export const CELL = 56;
export const LEFT = 32;
/** The grass. The digger stands here in row -1. */
export const TOP = 204;

export interface Cell {
  col: number;
  row: number;
}
export const middle = ({ col, row }: Cell) => ({ x: LEFT + (col + 0.5) * CELL, y: TOP + (row + 1) * CELL });

export interface WellsState extends BaseState {
  digger: Cell & { dx: number; dy: number; facing: number; wait: number; moving: boolean; digging: number };
  well: number;
  /** One for each cell, row by row. */
  ground: ('earth' | 'stone' | 'open')[];
  water: Cell;
  digs: number;
  /** Where the child listened, with one to three drops. They stay, so that nobody has to remember them. */
  marks: (Cell & { drops: number })[];
  phase: 'dig' | 'found' | 'next';
  left: number;
}

const inside = ({ col, row }: Cell) => col >= 0 && col < COLS && row >= 0 && row < ROWS;
export const at = (state: Pick<WellsState, 'ground'>, cell: Cell) => (inside(cell) ? state.ground[cell.row * COLS + cell.col] : cell.row === -1 && cell.col >= 0 && cell.col < COLS ? 'open' : 'stone');

/** The way through earth and tunnels, without stones; the fewest digs first. */
export function wayTo(state: Pick<WellsState, 'ground'>, from: Cell, to: Cell): Cell[] | null {
  const key = ({ col, row }: Cell) => `${col},${row}`;
  const best = new Map([[key(from), 0]]);
  const open: { cell: Cell; cost: number; way: Cell[] }[] = [{ cell: from, cost: 0, way: [] }];
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const { cell, cost, way } = open.shift()!;
    if (key(cell) === key(to)) return way;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const next = { col: cell.col + dx, row: cell.row + dy };
      const what = at(state, next);
      const price = cost + (what === 'earth' ? 10 : 1);
      if (what === 'stone' || price >= (best.get(key(next)) ?? Infinity)) continue;
      best.set(key(next), price);
      open.push({ cell: next, cost: price, way: [...way, next] });
    }
  }
  return null;
}

/** New ground with water deep down that can always be reached. */
function newWell(random: () => number, well: number): Pick<WellsState, 'ground' | 'water' | 'marks' | 'digs'> {
  for (;;) {
    const water = { col: 1 + Math.floor(random() * (COLS - 2)), row: ROWS - 1 - Math.floor(random() * 2) };
    const ground: WellsState['ground'] = Array(COLS * ROWS).fill('earth');
    for (let i = 0; i < settings.stones[well]; i++) ground[Math.floor(random() * ground.length)] = 'stone';
    ground[water.row * COLS + water.col] = 'earth';
    if (wayTo({ ground }, { col: 0, row: -1 }, water)) return { ground, water, marks: [], digs: 0 };
  }
}

export const dropsAt = ({ water }: Pick<WellsState, 'water'>, { col, row }: Cell) => {
  const far = Math.abs(water.col - col) + Math.abs(water.row - row);
  return far <= settings.near ? 3 : far <= settings.middle ? 2 : 1;
};

export const logic: Logic<WellsState> = {
  progress: (state) => state.well / settings.stones.length,

  create(base, demo) {
    const state: WellsState = {
      ...base,
      digger: { col: 3, row: -1, dx: 0, dy: 1, facing: 1, wait: 0, moving: false, digging: 0 },
      well: 0,
      ...newWell(base.random, 0),
      phase: 'dig',
      left: 0,
    };
    if (!demo) tell(state, 'intro', 11);
    return state;
  },

  step(state, input, seconds) {
    const { digger } = state;
    digger.digging = Math.max(0, digger.digging - seconds);
    if (state.phase !== 'dig') return finishWell(state, seconds);

    digger.wait = Math.max(0, digger.wait - seconds);
    digger.moving = false;
    state.hint = state.marks.length ? { key: 'hint.dig', button: 'a' } : { key: 'hint.listen', button: 'b' };
    if (input.x || input.y) {
      digger.dx = input.x;
      digger.dy = input.x ? 0 : input.y;
      if (input.x) digger.facing = input.x;
    }
    const goal = { col: digger.col + digger.dx, row: digger.row + digger.dy };
    const what = at(state, goal);
    if ((input.x || input.y) && what === 'open') {
      digger.moving = true;
      if (digger.wait > 0) return;
      digger.wait = settings.stepSeconds;
      Object.assign(digger, goal);
      return;
    }
    if (digger.wait > 0) return;
    if (input.bHit) listen(state);
    else if (input.aHit) dig(state, goal, what);
  },
};

function listen(state: WellsState) {
  const { digger } = state;
  digger.wait = settings.listenSeconds;
  const { col, row } = digger;
  const drops = dropsAt(state, digger);
  state.marks = [...state.marks.filter((mark) => mark.col !== col || mark.row !== row), { col, row, drops }];
  const { x, y } = middle(digger);
  emit(state, { sound: drops === 3 ? 'splash' : 'whoosh', type: 'listen', x, y });
}

function dig(state: WellsState, goal: Cell, what: ReturnType<typeof at>) {
  const { digger } = state;
  const { x, y } = middle(goal);
  if (what === 'open') return;
  digger.wait = settings.digSeconds;
  digger.digging = 0.25;
  if (what === 'stone') return emit(state, { sound: 'stone', x, y: y - 28 });
  state.ground[goal.row * COLS + goal.col] = 'open';
  state.digs++;
  emit(state, { sound: 'step', x, y: y - 28, effect: 'dust' });
  if (goal.col !== state.water.col || goal.row !== state.water.row) return;
  const points = settings.wellPoints + Math.max(0, settings.bonus - state.digs * settings.digCost);
  state.score += points;
  state.idle = 0;
  state.phase = 'found';
  state.left = 2;
  state.hint = null;
  emit(state, { sound: 'splash', type: 'water', x, y: y - 28, effect: 'splash', text: `+${points}` });
}

/** The water rises, the text tells what happened at this well, and then the next one begins. */
function finishWell(state: WellsState, seconds: number) {
  state.left -= seconds;
  state.digger.moving = false;
  if (state.phase === 'found') {
    if (state.left > 0) return;
    state.phase = 'next';
    if (state.well < settings.stones.length - 1) return tell(state, `well.${state.well}`, 9);
    state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
    state.done = true;
    emit(state, { sound: 'success' });
    return tell(state, 'ending', 10);
  }
  state.well++;
  Object.assign(state, newWell(state.random, state.well), { phase: 'dig' });
  Object.assign(state.digger, { col: 3, row: -1, dx: 0, dy: 1, facing: 1 });
  emit(state, { type: 'moved' });
}
