import { C, Canvas } from './canvas.ts';

type Ramp = string[];

export interface Look {
  robe: Ramp;
  /** Cloth over the head; without it the hair shows. */
  scarf?: Ramp;
  hair?: Ramp;
  beard?: Ramp;
  belt?: Ramp;
  /** A second piece of clothing over the shoulder. */
  cloak?: Ramp;
  /** Short clothes to the knee, for running. */
  short?: boolean;
  child?: boolean;
  skin?: Ramp;
  /** Drawn into every frame at the front hand. */
  item?: (c: Canvas, x: number, y: number) => void;
}

const W = 24;
const H = 34;

interface Pose {
  bob: number;
  /** How far the front and back foot are from the middle, and how high. */
  front: [number, number];
  back: [number, number];
  /** Hand position relative to the shoulder. */
  hand: [number, number];
  bend: number;
  blink?: boolean;
}

/** One frame of a person who looks to the right. */
export function person(look: Look, pose: Pose) {
  const c = new Canvas(W, H);
  const skin = look.skin ?? C.skin;
  const [r0, r1, r2, r3] = look.robe;
  const belt = look.belt ?? C.wood;
  const small = look.child ? 5 : 0;
  const ground = H - 2;
  const hip = ground - 11 + (small ? 2 : 0) + pose.bob;
  const neck = 13 + small + pose.bob + pose.bend;
  const lean = pose.bend * 0.6;
  const cx = 11;
  const top = cx + lean;
  const hem = look.short ? ground - 6 : ground - 2;

  // Feet with sandals.
  for (const [[dx, lift], tone] of [
    [pose.back, 1],
    [pose.front, 2],
  ] as [[number, number], number][]) {
    const x = Math.round(cx + dx);
    if (look.short) c.rect(x - 1, hem - 1, 3, ground - hem - lift, skin[tone]);
    c.rect(x - 1, ground - 2 - lift, 3, 1, skin[tone]);
    c.rect(x - 1, ground - 1 - lift, 5, 1, C.wood[tone]);
  }

  // The robe: silhouette, then light from the left and folds by hand.
  const sway = Math.round((pose.front[0] + pose.back[0]) / 2);
  const wide = Math.max(5, (Math.abs(pose.front[0] - pose.back[0]) >> 1) + 4);
  c.poly([[top - 4, neck], [top + 4, neck], [top + 5, neck + 4], [cx + 5, hip], [cx + wide + 1 + sway, hem], [cx - wide + sway, hem], [cx - 5, hip], [top - 5, neck + 4]], r2);
  const robe = [r0, r1, r2, r3];
  c.on(robe, (p) => {
    p.poly([[top + 2, neck], [top + 6, neck], [cx + 7, hip], [cx + wide + 3 + sway, hem], [cx + 3 + sway, hem], [cx + 2, hip]], r1);
    p.rect(top - 4, neck + 1, 3, 4, r3).rect(top - 4, neck + 5, 2, 2, r3);
    p.line(cx - 3, hip + 3, cx - 4 + sway, hem - 1, r3).line(cx - 2, hip + 3, cx - 2 + sway, hem - 4, r3);
    p.line(cx, hip + 2, cx + sway, hem, r1).line(cx + 4, hip + 2, cx + 5 + sway, hem, r0);
    p.rect(cx - wide + sway, hem - 1, wide * 2 + 1, 1, r1);
    p.line(top, neck + 3, top + 2, hip - 2, r1);
  });
  c.on(robe, (p) => p.rect(cx - 6, hip - 1, 13, 2, belt[2]).rect(cx + 1, hip - 1, 6, 2, belt[1]).px(cx + 1, hip, C.gold[2]));
  if (look.cloak) {
    const [, k1, k2, k3] = look.cloak;
    c.poly([[top - 5, neck], [top, neck], [cx - 1, hip + 2], [cx - 2 + sway, hem - 3], [cx - wide - 1 + sway, hem - 3], [cx - 6, hip]], k2);
    c.on([k2], (p) => p.line(top - 5, neck, cx - 6 + sway, hem - 4, k3).line(top - 1, neck + 2, cx - 3 + sway, hem - 3, k1));
  }

  // Head: face, hair or cloth, beard.
  const hx = Math.round(top) - 4;
  const hy = neck - 11;
  c.rect(hx + 3, hy + 9, 4, 3, skin[1]);
  c.rect(hx + 1, hy + 2, 8, 8, skin[2]).rect(hx + 6, hy + 3, 3, 5, skin[3]).rect(hx + 2, hy + 9, 6, 1, skin[1]);
  c.px(hx + 9, hy + 6, skin[3]);
  const eye = pose.blink ? skin[1] : C.line;
  c.px(hx + 5, hy + 5, eye).px(hx + 7, hy + 5, eye);
  if (!pose.blink) c.px(hx + 5, hy + 6, eye).px(hx + 7, hy + 6, eye);
  const hair = look.hair ?? C.brown;
  c.rect(hx + 4, hy + 4, 2, 1, hair[1]).rect(hx + 7, hy + 4, 2, 1, hair[1]);
  c.px(hx + 7, hy + 8, skin[0]);
  if (look.beard) {
    const [, b1, b2, b3] = look.beard;
    c.rect(hx + 2, hy + 7, 2, 4, b1).rect(hx + 3, hy + 9, 6, 2, b2).rect(hx + 4, hy + 11, 4, 1, b1);
    c.rect(hx + 6, hy + 7, 3, 1, b2).px(hx + 8, hy + 9, b3).px(hx + 6, hy + 10, b3).px(hx + 7, hy + 8, skin[1]);
  }
  if (look.scarf) {
    const [s0, s1, s2, s3] = look.scarf;
    c.rect(hx + 1, hy, 7, 2, s2).rect(hx, hy + 1, 4, 3, s2).rect(hx - 1, hy + 3, 3, 9, s2).rect(hx - 2, hy + 7, 4, 7, s1);
    c.rect(hx + 1, hy, 5, 1, s3).rect(hx, hy + 2, 2, 5, s3).px(hx + 7, hy + 1, s1).rect(hx + 2, hy + 3, 6, 1, s1);
    c.rect(hx + 1, hy + 8, 1, 6, s0).px(hx - 1, hy + 9, s2).px(hx - 1, hy + 11, s2);
    if (!look.beard) c.rect(hx + 2, hy + 4, 1, 4, hair[1]);
  } else {
    c.rect(hx + 1, hy, 7, 3, hair[2]).rect(hx, hy + 2, 3, 6, hair[1]).rect(hx + 2, hy, 4, 1, hair[3]);
    c.px(hx + 8, hy + 2, hair[1]).px(hx + 4, hy + 3, hair[1]).px(hx + 7, hy + 3, hair[1]).px(hx + 1, hy + 3, hair[3]);
  }

  // The front arm last, with a sleeve.
  const sx = Math.round(top) + 1;
  const sy = neck + 2;
  const [ax, ay] = pose.hand;
  c.line(sx, sy, sx + ax * 0.6, sy + ay * 0.6, r1, 3);
  c.line(sx - 1, sy, sx + ax * 0.5 - 1, sy + ay * 0.5, r3, 1);
  c.line(sx + ax * 0.6, sy + ay * 0.6, sx + ax, sy + ay, skin[2], 2);
  look.item?.(c, sx + ax, sy + ay);
  return c.outline();
}

const poses: Pose[] = [
  { bob: 0, front: [2, 0], back: [-3, 0], hand: [2, 8], bend: 0 },
  { bob: 1, front: [2, 0], back: [-3, 0], hand: [2, 8], bend: 0, blink: true },
  { bob: 0, front: [5, 0], back: [-6, 1], hand: [-2, 8], bend: 0 },
  { bob: 1, front: [1, 0], back: [-1, 2], hand: [1, 8], bend: 0 },
  { bob: 0, front: [-5, 1], back: [5, 0], hand: [5, 7], bend: 0 },
  { bob: 1, front: [-1, 2], back: [1, 0], hand: [2, 8], bend: 0 },
  { bob: 1, front: [3, 0], back: [-3, 0], hand: [5, 7], bend: 3 },
  { bob: 2, front: [4, 0], back: [-4, 0], hand: [6, 9], bend: 6 },
  { bob: 0, front: [2, 0], back: [-3, 0], hand: [5, 1], bend: 0 },
  { bob: 0, front: [2, 0], back: [-3, 0], hand: [7, -6], bend: 0 },
  { bob: 1, front: [3, 0], back: [-3, 0], hand: [6, 1], bend: 3 },
  { bob: 9, front: [6, 0], back: [-6, 0], hand: [6, 5], bend: 5 },
];

/** Frames: 0-1 stand, 2-5 walk, 6-8 pick up, 9 arm raised, 10 hand at the mouth, 11 kneeling. */
export const personFrames = (look: Look) => poses.map((pose) => person(look, pose));

export const looks = {
  ruth: { robe: C.blue, scarf: C.linen, hair: C.brown },
  naomi: { robe: C.purple, scarf: C.gray, hair: C.gray, cloak: C.teal },
  boaz: { robe: C.linen, scarf: C.linen, beard: C.brown, cloak: C.purple },
  harvester: { robe: C.olive, scarf: C.linen, beard: C.brown },
  harvester2: { robe: C.brown, scarf: C.teal, beard: C.gray },
  shepherd: { robe: C.brown, scarf: C.teal, beard: C.brown },
  noah: { robe: C.linen, scarf: C.brown, beard: C.linen, cloak: C.brown },
  david: { robe: C.linen, hair: C.brown, cloak: C.red, short: true },
  elijah: { robe: C.brown, hair: C.brown, beard: C.brown, short: true, belt: C.wood },
  gideon: { robe: C.blue, scarf: C.linen, beard: C.brown },
  joshua: { robe: C.red, scarf: C.linen, beard: C.gray },
  nehemiah: { robe: C.teal, scarf: C.linen, beard: C.brown },
  paul: { robe: C.linen, hair: C.gray, beard: C.gray, cloak: C.olive },
  priest: { robe: C.linen, scarf: C.linen, beard: C.brown, belt: C.blue },
  soldier: { robe: C.olive, scarf: C.brown, beard: C.brown },
  sister: { robe: C.red, scarf: C.linen, hair: C.brown, child: true },
  princess: { robe: C.linen, hair: C.night, belt: C.gold, cloak: C.teal },
  servant: { robe: C.linen, hair: C.night, short: true },
  child: { robe: C.blue, hair: C.brown, child: true },
  woman: { robe: C.green, scarf: C.gold, hair: C.brown },
  man: { robe: C.red, scarf: C.linen, beard: C.brown },
} satisfies Record<string, Look>;
