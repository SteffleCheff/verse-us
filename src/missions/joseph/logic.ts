import { emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export const COLUMNS = 8;
export const ROWS = 10;
/** The size of one place in the storehouse, and where the storehouse stands on the screen. */
export const SIZE = 38;
export const LEFT = 480 - (COLUMNS * SIZE) / 2;
export const TOP = 84;

type Cell = [x: number, y: number];
/** Easy shapes only: no shape that always leaves a gap on flat ground. */
export const SHAPES: Cell[][] = [
  [[0, 0], [1, 0]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [1, 1], [2, 1]],
  [[2, 0], [0, 1], [1, 1], [2, 1]],
  [[1, 0], [0, 1], [1, 1], [2, 1]],
];

export interface Piece {
  /** Number of the shape; it also decides what is stored: sacks, baskets, jars or sheaves. */
  kind: number;
  cells: Cell[];
  x: number;
  y: number;
}
export interface JosephState extends BaseState {
  /** Rows from top to bottom; null is an empty place. */
  store: (number | null)[][];
  piece: Piece;
  next: number;
  year: number;
  /** Full rows that shine before they are carried away. */
  full: number[];
  clearing: number;
  falling: number;
  /** Seconds until the held stick moves the piece again. */
  repeat: number;
  held: number;
}

const emptyRow = () => Array<number | null>(COLUMNS).fill(null);
const pieceOf = (kind: number): Piece => ({ kind, cells: SHAPES[kind], x: 3, y: 0 });
export const placesOf = ({ cells, x, y }: Piece): Cell[] => cells.map(([cx, cy]) => [x + cx, y + cy]);
export const fits = (store: JosephState['store'], piece: Piece) => placesOf(piece).every(([x, y]) => x >= 0 && x < COLUMNS && y < ROWS && store[y][x] === null);

export function turned(piece: Piece): Piece {
  const high = Math.max(...piece.cells.map(([, y]) => y));
  return { ...piece, cells: piece.cells.map(([x, y]) => [high - y, x]) };
}

/** Where the piece would come to rest. */
export function landing(store: JosephState['store'], piece: Piece): Piece {
  let low = piece;
  while (fits(store, { ...low, y: low.y + 1 })) low = { ...low, y: low.y + 1 };
  return low;
}

function land(state: JosephState) {
  const { store, piece } = state;
  for (const [x, y] of placesOf(piece)) store[y][x] = piece.kind;
  state.full = store.flatMap((row, y) => (row.includes(null) ? [] : [y]));
  const middle = { x: LEFT + (piece.x + 1) * SIZE, y: TOP + (piece.y + 1) * SIZE };
  if (!state.full.length) {
    emit(state, { sound: 'wood', ...middle, effect: 'dust' });
    bringNext(state);
    return;
  }
  const points = state.full.length * settings.rowPoints + (state.full.length - 1) * settings.doublePoints;
  state.score += points;
  state.idle = 0;
  state.clearing = settings.clearSeconds;
  emit(state, { sound: 'collect', ...middle, effect: 'sparkle', text: `+${points}`, type: 'stored' });
}

function bringNext(state: JosephState) {
  state.piece = pieceOf(state.next);
  state.next = Math.floor(state.random() * SHAPES.length);
  state.falling = 0;
  if (fits(state.store, state.piece)) return;
  // Too high: helpers carry the upper half away, and the game goes on.
  state.store = state.store.map((row, y) => (y < ROWS / 2 ? emptyRow() : row));
  state.score = Math.max(0, state.score - settings.tooHighCosts);
  emit(state, { sound: 'retry', x: 480, y: TOP + 60, text: `-${settings.tooHighCosts}`, type: 'high' });
}

export const logic: Logic<JosephState> = {
  progress: (state) => state.year / settings.years,

  create(base, demo) {
    const state: JosephState = {
      ...base,
      store: Array.from({ length: ROWS }, emptyRow),
      piece: pieceOf(4),
      next: 3,
      year: 0,
      full: [],
      clearing: 0,
      falling: 0,
      repeat: 0,
      held: 0,
    };
    if (!demo) tell(state, 'intro');
    return state;
  },

  step(state, input, seconds) {
    if (state.full.length) {
      state.clearing -= seconds;
      if (state.clearing > 0) return;
      const rest = state.store.filter((_, y) => !state.full.includes(y));
      state.store = [...state.full.map(emptyRow), ...rest];
      state.year = Math.min(settings.years, state.year + state.full.length);
      state.full = [];
      if (state.year < settings.years) return bringNext(state);
      state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
      state.done = true;
      state.hint = null;
      tell(state, 'ending');
      return;
    }
    const attempt = (piece: Piece) => {
      if (!fits(state.store, piece)) return false;
      state.piece = piece;
      return true;
    };

    // One step when the stick is pushed, then more while it is held.
    state.repeat -= seconds;
    if (input.x !== state.held) state.repeat = 0;
    if (input.x && state.repeat <= 0) {
      if (attempt({ ...state.piece, x: state.piece.x + input.x })) emit(state, { sound: 'step' });
      state.repeat = input.x === state.held ? settings.repeatSeconds : settings.repeatAfter;
    }
    state.held = input.x;

    if (input.aHit) {
      const next = turned(state.piece);
      // At a wall the piece moves aside to make room.
      if ([0, -1, 1, -2].some((aside) => attempt({ ...next, x: next.x + aside }))) emit(state, { sound: 'turn' });
    }
    state.hint = state.help ? { key: 'hint.drop', button: 'b' } : null;
    if (input.bHit) {
      state.piece = landing(state.store, state.piece);
      land(state);
      return;
    }
    state.falling += seconds;
    if (state.falling < (input.y > 0 ? settings.fastSeconds : settings.fallSeconds)) return;
    state.falling = 0;
    if (!attempt({ ...state.piece, y: state.piece.y + 1 })) land(state);
  },
};
