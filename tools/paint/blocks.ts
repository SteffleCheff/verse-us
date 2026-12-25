import { C, Canvas, randomFrom } from './canvas.ts';

/** Four colours from dark to light. */
type Ramp = string[];

/** One side of a cube: patches of two points, light on the upper left edge, dark on the lower right, as in the title. */
function block(c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp, seed: number) {
  const random = randomFrom(seed * 977 + w * 31 + h);
  for (let i = 0; i < 4; i++) random();
  c.rect(x, y, w, h, ramp[2]);
  for (let j = 0; j < h; j += 2)
    for (let i = 0; i < w; i += 2) {
      const v = random();
      if (v < 0.2 || v > 0.82) c.rect(x + i, y + j, Math.min(2, w - i), Math.min(2, h - j), ramp[v < 0.2 ? 1 : 3]);
    }
  c.rect(x, y, w, 1, ramp[3]).rect(x, y, 1, h, ramp[3]).rect(x, y + h - 1, w, 1, ramp[1]).rect(x + w - 1, y, 1, h, ramp[1]);
}

export interface BlockLook {
  robe: Ramp;
  hair: Ramp;
  cloak: Ramp;
  staff?: boolean;
}
interface Pose {
  /** How far the feet are apart. */
  step?: number;
  /** How far head and body come down and forward. */
  down?: number;
  bend?: number;
  arm?: 'up' | 'mouth' | 'low';
}
const SKIN = ['#8A4A22', '#C77A40', '#E9A469', '#F6C38D'];

/** A person made of blocks, looking right. */
export function blockPerson(look: BlockLook, { step = 0, down = 0, bend = 0, arm }: Pose = {}) {
  const c = new Canvas(32, 40);
  const ground = 38;
  const top = ground - 22 + down;
  const { robe, hair, cloak } = look;
  block(c, 10 - step, ground - 9, 5, 9, [robe[0], robe[0], robe[1], robe[1]], 3);
  c.rect(10 - step, ground - 2, 6, 2, C.wood[1]);
  block(c, 15 + step, ground - 9, 5, 9, SKIN, 4);
  c.rect(15 + step, ground - 2, 6, 2, C.wood[2]);
  block(c, 9 + bend, top, 12, 15 - down, robe, 5);
  block(c, 9 + bend, top, 5, 13 - down, cloak, 6);
  c.rect(9 + bend, top + 10 - down, 12, 2, C.wood[1]).rect(17 + bend, top + 10 - down, 2, 2, C.gold[2]);

  const [hx, hy] = [9 + bend, top - 12];
  block(c, hx, hy, 12, 12, SKIN, 7);
  c.rect(hx + 6, hy + 5, 2, 3, C.line).rect(hx + 10, hy + 5, 1, 3, C.line).px(hx + 6, hy + 5, '#FFFFFF').rect(hx + 8, hy + 9, 3, 1, SKIN[0]);
  block(c, hx - 1, hy - 1, 14, 5, hair, 8);
  block(c, hx - 1, hy + 3, 4, 6, hair, 9);

  const sleeve = [robe[0], robe[0], robe[1], robe[2]];
  const ax = 16 + bend + step / 2;
  // The staff stands on the ground; with a raised arm he lifts it.
  if (look.staff) {
    const [sx, sy] = [21 + Math.round(step / 2), arm === 'up' ? -4 : 0];
    c.rect(sx, ground - 30 + sy, 2, 30, C.wood[3]).rect(sx, ground - 32 + sy, 6, 2, C.wood[3]).rect(sx + 4, ground - 30 + sy, 2, 3, C.wood[3]);
  }
  if (arm === 'up') {
    block(c, ax + 2, top - 5, 4, 8, sleeve, 10);
    c.rect(ax + 2, top - 8, 5, 3, SKIN[2]);
  } else if (arm === 'mouth') {
    block(c, ax, top, 6, 4, sleeve, 10);
    c.rect(ax + 2, top - 3, 3, 3, SKIN[2]);
  } else {
    block(c, ax, top + 1, 4, 8, sleeve, 10);
    c.rect(ax, top + 9, 4, 3, SKIN[2]);
    if (look.staff) c.rect(ax + 4, top + 9, 3, 3, SKIN[2]);
  }
  return c.outline();
}

/** The same order as all sheets of people: 0-1 stand, 2-5 walk, 6-8 pick up, 9 arm up, 10 hand at the mouth, 11 kneel. */
const POSES: Pose[] = [
  {}, { down: 1 },
  { step: 3 }, { down: 1 }, { step: -3 }, { down: 1 },
  { down: 2, bend: 1 }, { down: 4, bend: 2 }, { down: 6, bend: 3 },
  { arm: 'up' }, { arm: 'mouth' }, { down: 7 },
];
export const blockPersonFrames = (look: BlockLook) => POSES.map((pose) => blockPerson(look, pose));

const WOOL = ['#A89E94', '#D3CABF', '#F1EDE4', '#FFFFFF'];
const FACE = ['#3E2E28', '#6E5548', '#8E7160', '#A98B78'];
const FUR = ['#8A4F18', '#C07E2C', '#E0A347', '#F3C574'];
const MANE = ['#4A230C', '#6E3714', '#90501F', '#B06C2E'];
const BEAR_FACE = ['#4A2A17', '#6E4325', '#94623A', '#B98450'];
const BEAR = ['#24130A', '#4A2A17', '#6E4325', '#94623A'];

/** Legs swing in frames 2 to 5. Frame 1 lowers the head a little. */
const swing = (frame: number) => [0, 0, 2, 0, -2, 0][frame];

export function blockSheep(frame: number) {
  const c = new Canvas(32, 24);
  const ground = 22;
  const s = swing(frame);
  const nod = frame === 1 ? 2 : frame % 2;
  for (const [x, shift, tone] of [[8, -s, 0], [19, s, 0], [5, s, 1], [16, -s, 1]]) c.rect(x + shift, ground - 7, 3, 7, FACE[tone + 1]).rect(x + shift, ground - 2, 3, 2, FACE[0]);
  block(c, 4, ground - 17, 19, 12, WOOL, 12);
  for (const [x, y] of [[7, 3], [12, 6], [17, 3], [9, 8], [15, 9], [20, 7]]) c.rect(x, ground - 17 + y, 2, 1, WOOL[1]).px(x, ground - 16 + y, WOOL[0]);
  const head = ground - 18 + nod;
  block(c, 20, head, 9, 9, FACE, 13);
  block(c, 19, head - 2, 9, 4, WOOL, 14);
  c.rect(18, head + 2, 3, 3, FACE[1]).rect(25, head + 4, 2, 2, C.line).px(25, head + 4, '#FFFFFF').px(28, head + 6, C.line);
  return c.outline();
}

function blockHunter(kind: 'lion' | 'bear', frame: number, width = 44) {
  const c = new Canvas(width, 30);
  const ground = 28;
  const s = swing(frame);
  const nod = frame % 2;
  const fur = kind === 'lion' ? FUR : BEAR;
  if (kind === 'lion') c.rect(3, ground - 20, 3, 8, fur[1]).rect(2, ground - 23, 4, 4, MANE[2]);
  else c.rect(3, ground - 17, 3, 4, fur[1]);
  for (const [x, shift, tone] of [[10, -s, 1], [26, s, 1], [6, s, 2], [22, -s, 2]]) c.rect(x + shift, ground - 9, 4, 9, fur[tone]).rect(x + shift, ground - 2, 5, 2, fur[1]);
  block(c, 5, ground - (kind === 'lion' ? 18 : 20), 24, kind === 'lion' ? 11 : 13, fur, 21);
  const head = ground - 21 + nod;
  if (kind === 'lion') block(c, 22, head - 3, 15, 17, MANE, 22);
  else c.rect(27, head - 3, 4, 4, fur[1]).rect(34, head - 3, 4, 4, fur[1]);
  block(c, 27, head, 11, 11, kind === 'lion' ? fur : BEAR_FACE, 23);
  c.rect(31, head + 4, 2, 3, C.line).px(31, head + 4, '#FFFFFF').rect(35, head + 4, 1, 3, C.line);
  c.rect(33, head + 8, 7, 4, kind === 'lion' ? fur[3] : '#D3B08A').rect(37, head + 8, 3, 2, C.line);
  if (kind === 'lion') c.rect(25, head - 4, 4, 4, fur[1]);
  return c.outline();
}
const FRAMES = [0, 1, 2, 3, 4, 5];
export const blockSheepFrames = () => FRAMES.map(blockSheep);
export const blockHunterFrames = (kind: 'lion' | 'bear') => FRAMES.map((frame) => blockHunter(kind, frame));
/** It gently holds a sheep by the wool. */
export const blockCarryingFrames = (kind: 'lion' | 'bear') => [2, 3, 4, 5].map((frame) => blockHunter(kind, frame, 68).draw(blockSheep(0), 35, 5));

export const DAVID: BlockLook = { robe: C.linen, hair: C.brown, cloak: C.red, staff: true };
