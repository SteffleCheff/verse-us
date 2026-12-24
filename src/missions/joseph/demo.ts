import { tap, type DemoBot } from '../../core/game.ts';
import { COLUMNS, ROWS, fits, landing, placesOf, turned, type JosephState, type Piece } from './logic.ts';

/** Low is good, gaps are bad, full rows are very good. */
function rate(store: JosephState['store'], piece: Piece) {
  const after = store.map((row) => [...row]);
  for (const [x, y] of placesOf(piece)) after[y][x] = piece.kind;
  let bad = 0;
  const heights = Array.from({ length: COLUMNS }, (_, x) => {
    const top = after.findIndex((row) => row[x] !== null);
    if (top < 0) return 0;
    for (let y = top; y < ROWS; y++) if (after[y][x] === null) bad += 6;
    return ROWS - top;
  });
  heights.forEach((height, x) => (bad += height + (x ? Math.abs(height - heights[x - 1]) : 0)));
  return bad - after.filter((row) => !row.includes(null)).length * 14;
}

/** Plays the game: for the demo screen and for the test. */
export const bot: DemoBot<JosephState> = (state) => {
  const none = { x: 0 as const, y: 0 as const, a: false, b: false };
  const { store, piece, full, falling } = state;
  if (full.length) return none;
  let best = { bad: Infinity, turns: 0, x: 0 };
  for (let turns = 0, shape = piece; turns < 4; turns++, shape = turned(shape)) {
    for (let x = 0; x < COLUMNS; x++) {
      const there = { ...shape, x };
      if (!fits(store, there)) continue;
      const bad = rate(store, landing(store, there));
      if (bad < best.bad) best = { bad, turns, x };
    }
  }
  if (best.turns) return { ...none, a: tap(state, true) };
  if (best.x !== piece.x) return { ...none, x: best.x > piece.x ? 1 : -1 };
  // A look at the place before it falls.
  return { ...none, b: tap(state, piece.y > 0 && falling > 0.3) };
};
