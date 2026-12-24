import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export const ROW = 100;
export const FLOOR = 470;
export const TRUNK = 480;
/** Half of the trunk. Up here the wood is too thick to climb through. */
export const THICK = 58;
export const rowY = (row: number) => FLOOR - row * ROW;

export interface Branch {
  side: -1 | 1;
  length: number;
  /** Thin wood bends after a moment. */
  thin: boolean;
  /** Leaves that are in the way, as far from the trunk as this. */
  leaves: number | null;
}
export interface Row {
  branches: Branch[];
  /** A twig hangs down here. Only there he can climb up to this row. */
  twig: number;
}

export interface ZacchaeusState extends BaseState {
  climber: { x: number; row: number; facing: number; moving: boolean };
  /** Row 0 is the ground. */
  tree: Row[];
  jump: { from: number; to: number; left: number } | null;
  /** Seconds on the thin branch. */
  bending: number;
  highest: number;
  phase: 'climb' | 'look';
}

/** The branch on which x lies, or undefined. On the trunk every branch will do. */
export const branchAt = (tree: Row[], row: number, x: number) => tree[row]?.branches.find(({ side, length }) => (x - TRUNK) * side >= -THICK && (x - TRUNK) * side <= length);
export const leavesOf = ({ side, leaves }: Branch) => (leaves === null ? null : TRUNK + side * leaves);
export const canClimb = ({ tree }: Pick<ZacchaeusState, 'tree'>, row: number, x: number) => Boolean(tree[row + 1]) && Math.abs(x - tree[row + 1].twig) < 40;

/** Each twig hangs somewhere else, so he has to walk along every branch. */
function growTree(random: () => number): Row[] {
  const places = [TRUNK];
  while (places.length <= settings.rows) {
    const place = TRUNK + (random() < 0.5 ? -1 : 1) * (90 + Math.floor(random() * 8) * 30);
    if (Math.abs(place - places[places.length - 1]) > 130) places.push(place);
  }
  return places.map((twig, row) => {
    if (!row) return { branches: [], twig };
    const next = places[row + 1] ?? twig;
    const branches = ([-1, 1] as const).flatMap((side): Branch[] => {
      const far = Math.max((twig - TRUNK) * side, (next - TRUNK) * side);
      // A side that nobody needs has a branch now and then.
      if (far <= 0 && random() < 0.6) return [];
      const thin = row > 2 && row < settings.rows && random() < 0.35;
      const from = Math.max(THICK, Math.min((twig - TRUNK) * side, (next - TRUNK) * side));
      const leaves = !thin && far - from > 90 && random() < 0.75 ? Math.round((from + far) / 2) : null;
      return [{ side, length: Math.max(140, far + 34), thin, leaves }];
    });
    return { branches, twig };
  });
}

export const logic: Logic<ZacchaeusState> = {
  progress: (state) => state.highest / settings.rows,

  create(base, demo) {
    const state: ZacchaeusState = {
      ...base,
      climber: { x: 250, row: 0, facing: 1, moving: false },
      tree: growTree(base.random),
      jump: null,
      bending: 0,
      highest: 0,
      phase: 'climb',
    };
    if (!demo) tell(state, 'intro', 11);
    return state;
  },

  step(state, input, seconds) {
    const { climber, tree } = state;
    climber.moving = false;
    if (state.jump) {
      state.jump.left -= seconds;
      if (state.jump.left <= 0) land(state);
      return;
    }
    if (state.phase === 'look') {
      state.hint = { key: 'hint.look', button: 'b' };
      if (input.bHit) finish(state);
      return;
    }

    if (input.x) move(state, input.x, seconds);
    const { row, x } = climber;
    const near = tree[row].branches.find((branch) => branch.leaves !== null && Math.abs(leavesOf(branch)! - x) < 74);
    if (near) state.hint = { key: 'hint.leaves', button: 'b' };
    else if (canClimb(state, row, x)) state.hint = { key: 'hint.climb', button: 'a' };
    else state.hint = { key: 'hint.search' };

    const under = row ? branchAt(tree, row, x) : undefined;
    state.bending = under?.thin && Math.abs(x - TRUNK) > THICK ? state.bending + seconds : 0;
    if (state.bending > settings.thinSeconds) return slip(state);

    if (input.bHit && near) {
      const [leafX, leafY] = [leavesOf(near)!, rowY(row) - 30];
      near.leaves = null;
      state.score += settings.leafPoints;
      state.idle = 0;
      emit(state, { sound: 'rustle', type: 'leaves', x: leafX, y: leafY, effect: 'sparkle', text: `+${settings.leafPoints}` });
    } else if (input.aHit) {
      if (canClimb(state, row, x)) {
        state.jump = { from: row, to: row + 1, left: settings.jumpSeconds };
        emit(state, { sound: 'jump' });
      } else emit(state, { sound: 'no', type: 'bump' });
    } else if (input.y === 1 && row && (row === 1 || (branchAt(tree, row - 1, x) && Math.abs(x - TRUNK) > THICK))) {
      state.jump = { from: row, to: row - 1, left: settings.jumpSeconds };
    }
  },
};

function move(state: ZacchaeusState, way: number, seconds: number) {
  const { climber, tree } = state;
  climber.facing = way;
  const old = climber.x;
  let x = old + way * settings.speed * seconds;
  if (climber.row) {
    const reach = (side: -1 | 1) => tree[climber.row].branches.find((branch) => branch.side === side)?.length ?? THICK - 20;
    x = clamp(x, TRUNK - reach(-1), TRUNK + reach(1));
    for (const branch of tree[climber.row].branches) {
      const leaves = leavesOf(branch);
      if (leaves !== null && Math.abs(x - leaves) < 34 && Math.abs(x - leaves) < Math.abs(old - leaves)) x = old;
    }
  } else x = clamp(x, 60, 900);
  climber.x = x;
  climber.moving = x !== old;
}

function land(state: ZacchaeusState) {
  const { climber } = state;
  climber.row = state.jump!.to;
  state.jump = null;
  state.bending = 0;
  emit(state, { sound: 'step' });
  if (climber.row <= state.highest) return;
  state.highest = climber.row;
  state.idle = 0;
  state.score += settings.rowPoints;
  emit(state, { x: climber.x, y: rowY(climber.row) - 70, text: `+${settings.rowPoints}` });
  if (climber.row === settings.rows) state.phase = 'look';
}

/** The thin branch bends, and he slides down to the row below. */
function slip(state: ZacchaeusState) {
  const { climber } = state;
  state.score = Math.max(0, state.score - settings.fallCosts);
  emit(state, { sound: 'whoosh', type: 'slip', x: climber.x, y: rowY(climber.row) - 60, text: `-${settings.fallCosts}` });
  const below = climber.row - 1;
  // He lands on wood in any case, if need be at the trunk.
  if (below && !branchAt(state.tree, below, climber.x)) climber.x = TRUNK;
  state.jump = { from: climber.row, to: below, left: settings.jumpSeconds };
}

/** He pushes the last leaves aside and can see the road. */
function finish(state: ZacchaeusState) {
  state.score += Math.round(settings.timePoints * Math.max(0, 1 - state.time / settings.seconds));
  state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
  state.done = true;
  state.hint = null;
  emit(state, { sound: 'success', type: 'view', x: state.climber.x, y: rowY(settings.rows) - 40, effect: 'heart' });
  tell(state, 'ending', 12);
}
