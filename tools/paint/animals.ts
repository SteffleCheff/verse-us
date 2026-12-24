import { C, Canvas } from './canvas.ts';

type Ramp = string[];
export interface Beast {
  w: number;
  h: number;
  coat: Ramp;
  /** Body box: left, top, width, height. */
  body: [number, number, number, number];
  leg: number;
  legWidth?: number;
  head: [number, number, number, number];
  neck?: number;
  extra?: (c: Canvas, bob: number) => void;
  behind?: (c: Canvas, bob: number) => void;
}

/** Four-legged animals looking right. Frames: 0-1 stand, 2-5 walk. */
export function beast(b: Beast, frame: number) {
  const c = new Canvas(b.w, b.h);
  const [c0, c1, c2, c3] = b.coat;
  const walking = frame >= 2;
  const bob = walking ? frame % 2 : 0;
  const ground = b.h - 2;
  const [bx, by, bw, bh] = b.body;
  const legs = walking ? [[2, -2], [0, 0], [-2, 2], [0, 0]][frame - 2] : [0, 0];
  const lw = b.legWidth ?? 2;
  const leg = (x: number, shift: number, color: string) => {
    c.rect(x, by + bh - 2 + bob, lw, 3, color);
    c.rect(x + shift, by + bh + bob, lw, ground - by - bh - bob, color).rect(x + shift, ground - 1, lw, 1, c0);
  };
  b.behind?.(c, bob);
  leg(bx + 3, legs[1], c1);
  leg(bx + bw - lw - 1, legs[0], c1);
  c.ellipse(bx + bw / 2, by + bh / 2 + bob, bw / 2, bh / 2, c2).rect(bx + 2, by + 1 + bob, bw - 4, bh - 2, c2);
  c.on([c2], (p) => {
    p.rect(bx, by + bh * 0.68 + bob, bw, bh, c1).rect(bx + 3, by + bob, bw * 0.55, Math.max(1, bh * 0.22), c3);
    p.rect(bx + bw * 0.3, by + bh * 0.4 + bob, 3, 1, c1).rect(bx + bw * 0.6, by + bh * 0.3 + bob, 2, 2, c1);
  });
  leg(bx + 1, legs[0], c2);
  leg(bx + bw - lw - 4, legs[1], c2);
  const nod = !walking && frame === 1 ? 1 : bob;
  const [hx, hy, hw, hh] = b.head;
  if (b.neck) c.poly([[bx + bw - 6, by + bh * 0.6 + bob], [bx + bw - 1, by + 1 + bob], [hx + hw * 0.6, hy + 2 + nod], [hx, hy + 1 + nod]], c2);
  c.ellipse(hx + hw / 2, hy + hh / 2 + nod, hw / 2, hh / 2, c2);
  c.on([c2], (p) => p.rect(hx + 1, hy + nod, hw * 0.5, 1, c3).rect(hx, hy + hh - 1 + nod, hw, 1, c1));
  c.rect(hx + hw * 0.55, hy + hh * 0.35 + nod, 2, 2, C.line).px(hx + hw * 0.55, hy + hh * 0.35 + nod, '#FFFFFF');
  b.extra?.(c, nod);
  return c.outline();
}

export const beastFrames = (b: Beast) => [0, 1, 2, 3, 4, 5].map((frame) => beast(b, frame));

const wool = (c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp) => {
  for (let i = 0; i < w; i += 3) c.ellipse(x + i + 1, y + ((i / 3) % 2), 2, 2, ramp[2]).px(x + i, y - 1, ramp[3]);
  for (let i = 1; i < w; i += 4) c.rect(x + i, y + h * 0.5 + (i % 3), 2, 1, ramp[1]);
};
const face = ['#1C121C', '#3A2A2A', '#5C4640', '#7E6458'];

export const animals = {
  sheep: { w: 24, h: 20, coat: C.linen, body: [3, 5, 14, 9], leg: 4, head: [14, 5, 7, 6], extra: (c, b) => {
    wool(c, 3, 5, 14, 9, C.linen);
    c.ellipse(18, 8 + b, 3, 2.4, face[2]).rect(16, 9 + b, 5, 1, face[1]).rect(18, 7 + b, 2, 2, C.line).px(18, 7 + b, '#FFFFFF');
    c.rect(14, 4 + b, 4, 3, C.linen[3]).rect(13, 7 + b, 2, 2, face[1]);
  } },
  lion: { w: 34, h: 26, coat: ['#6B3A12', '#A8651F', '#D9973A', '#F2C46B'], body: [5, 9, 19, 9], leg: 6, legWidth: 3, head: [20, 6, 9, 8], behind: (c) => {
    c.line(6, 11, 2, 7, '#A8651F', 2).rect(0, 4, 3, 3, C.wood[1]);
  }, extra: (c, b) => {
    c.ellipse(21, 10 + b, 6.5, 7, C.wood[2]);
    for (const [x, y] of [[16, 6], [19, 4], [15, 11], [17, 15], [22, 3], [21, 16]]) c.rect(x, y + b, 2, 2, C.wood[3]);
    c.ellipse(25, 10 + b, 4, 4, '#D9973A').rect(27, 11 + b, 4, 3, '#F2C46B').rect(30, 11 + b, 1, 1, C.line).rect(25, 9 + b, 2, 2, C.line).px(25, 9 + b, '#FFFFFF');
    c.rect(27, 13 + b, 3, 1, '#A8651F').rect(20, 5 + b, 2, 2, '#D9973A');
  } },
  lioness: { w: 34, h: 26, coat: ['#6B3A12', '#A8651F', '#D9973A', '#F2C46B'], body: [5, 9, 19, 9], leg: 6, legWidth: 3, head: [21, 6, 9, 8], behind: (c) => {
    c.line(6, 11, 2, 7, '#A8651F', 2).rect(0, 4, 3, 3, C.wood[1]);
  }, extra: (c, b) => c.rect(22, 4 + b, 3, 3, '#D9973A').rect(28, 10 + b, 3, 3, '#F2C46B').px(30, 10 + b, C.line) },
  bear: { w: 36, h: 28, coat: ['#24130A', '#4A2A17', '#6E4325', '#94623A'], body: [4, 7, 22, 13], leg: 6, legWidth: 4, head: [23, 6, 10, 9], extra: (c, b) => {
    c.rect(24, 4 + b, 3, 3, '#6E4325').rect(30, 11 + b, 4, 3, '#94623A').rect(33, 11 + b, 1, 2, C.line);
  } },
  elephant: { w: 46, h: 36, coat: ['#3A3F55', '#5E647E', '#8990AA', '#B4BACD'], body: [4, 7, 26, 18], leg: 8, legWidth: 5, head: [26, 5, 13, 13], behind: (c) => { c.line(5, 12, 2, 20, '#5E647E'); }, extra: (c, b) => {
    c.line(37, 12 + b, 41, 20, '#8990AA', 4).line(41, 20, 41, 28, '#8990AA', 3).line(41, 28, 44, 28, '#5E647E', 2);
    c.ellipse(28, 11 + b, 4.5, 6.5, '#5E647E').ellipse(27.5, 10.5 + b, 3, 5, '#8990AA').rect(36, 17 + b, 5, 2, C.linen[2]);
  } },
  cow: { w: 36, h: 28, coat: ['#3A1C0E', '#74401F', '#A3633A', '#CE9160'], body: [4, 8, 20, 11], leg: 7, legWidth: 3, head: [22, 6, 10, 8], behind: (c) => { c.line(5, 10, 2, 17, '#74401F').rect(1, 17, 2, 3, '#3A1C0E'); }, extra: (c, b) => {
    c.rect(29, 10 + b, 4, 4, '#ECBF85').px(32, 11 + b, C.line).line(24, 6 + b, 22, 2 + b, C.linen[2], 2).rect(21, 7 + b, 3, 2, '#74401F');
    c.ellipse(11, 12 + b * 0, 4, 3, C.linen[2]);
  } },
  donkey: { w: 34, h: 30, coat: C.gray, body: [4, 11, 18, 9], leg: 8, head: [22, 6, 10, 7], neck: 1, extra: (c, b) => {
    c.rect(23, 1 + b, 2, 7, C.gray[2]).rect(20, 2 + b, 2, 6, C.gray[1]).rect(29, 9 + b, 4, 4, C.gray[3]).px(32, 10 + b, C.line);
    c.line(19, 9 + b, 23, 6 + b, C.gray[0], 2).line(4, 13, 2, 20, C.gray[0]);
  } },
  gazelle: { w: 30, h: 28, coat: ['#5A2E14', '#9A5A2A', '#CC8A4C', '#EFC08A'], body: [4, 11, 15, 7], leg: 8, head: [19, 5, 8, 6], neck: 1, extra: (c, b) => {
    c.line(20, 5 + b, 18, 0, C.wood[0], 1).line(22, 5 + b, 21, 0, C.wood[0], 1).rect(5, 16, 11, 2, C.linen[2]).px(27, 8 + b, C.line).rect(18, 6 + b, 2, 2, '#9A5A2A');
  } },
  rabbit: { w: 18, h: 18, coat: ['#4A3626', '#7A5B40', '#A9825E', '#D3B08A'], body: [2, 8, 10, 7], leg: 1, head: [9, 5, 7, 6], extra: (c, b) => {
    c.rect(10, 1 + b, 2, 5, '#A9825E').rect(13, 1 + b, 2, 5, '#A9825E').px(10, 3 + b, '#E8705A').rect(1, 9, 2, 3, C.linen[3]);
  } },
  horse: { w: 40, h: 34, coat: ['#24110A', '#4A2412', '#74401F', '#9C6034'], body: [5, 12, 22, 10], leg: 9, legWidth: 3, head: [28, 5, 10, 7], neck: 1, behind: (c) => { c.poly([[6, 13], [1, 17], [1, 25], [5, 20]], '#24110A'); }, extra: (c, b) => {
    c.line(24, 12 + b, 30, 4 + b, '#24110A', 3).rect(29, 2 + b, 2, 4, '#74401F').px(37, 8 + b, C.line).rect(33, 6 + b, 1, 6, C.red[2]).line(26, 13, 34, 11 + b, C.red[2]);
  } },
  fox: { w: 26, h: 18, coat: ['#6B2410', '#B8481C', '#E37A2C', '#F6A95A'], body: [7, 7, 11, 6], leg: 4, head: [16, 4, 7, 6], behind: (c) => { c.ellipse(4, 8, 4, 3, '#E37A2C').rect(0, 7, 2, 3, C.linen[3]); }, extra: (c, b) => {
    c.rect(17, 2 + b, 2, 3, '#B8481C').rect(20, 2 + b, 2, 3, '#B8481C').rect(22, 8 + b, 2, 1, C.linen[3]).px(24, 7 + b, C.line).rect(19, 9 + b, 4, 1, C.linen[3]);
  } },
} satisfies Record<string, Beast>;

/** 0-1 sitting (blink), 2 stretched in the air. A big frog (k = 1.5) has more points, not larger ones. */
export function frog(frame: number, k = 1) {
  const c = new Canvas(Math.ceil(22 * k), Math.ceil(18 * k));
  const [g0, g1, g2, g3, g4] = C.green;
  const up = frame === 2 ? -2 : 0;
  const round = (x: number, y: number, rx: number, ry: number, color: string) => c.ellipse(x * k, y * k, rx * k, ry * k, color);
  const box = (x: number, y: number, w: number, h: number, color: string) => c.rect(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.max(1, Math.floor(h * k)), color);
  if (frame === 2) c.line(5 * k, 12 * k, k, 16 * k, g1, 2 * k).line(15 * k, 12 * k, 19 * k, 15 * k, g1, 2 * k);
  else {
    round(5, 13, 3.5, 3, g1);
    round(16, 13, 3.5, 3, g1);
    box(2, 15, 5, 1, g2);
    box(14, 15, 5, 1, g2);
  }
  round(10.5, 11 + up, 7, 4.5, g2);
  round(10.5, 13 + up, 5, 2.6, g4);
  round(6, 5 + up, 2.6, 2.6, g2);
  round(15, 5 + up, 2.6, 2.6, g2);
  box(5, 7 + up, 11, 3, g2);
  box(5, 8 + up, 4, 1, g3);
  box(8, 7 + up, 3, 1, g3);
  for (const x of [5, 14]) {
    if (frame === 1) box(x, 5 + up, 3, 1, g0);
    else {
      box(x, 4 + up, 3, 3, C.line);
      box(x, 4 + up, 1, 1, '#FFFFFF');
    }
  }
  box(7, 10 + up, 8, 1, g1);
  box(6, 9 + up, 1, 1, g1);
  box(15, 9 + up, 1, 1, g1);
  if (frame !== 2) {
    box(8, 15, 2, 1, g1);
    box(12, 15, 2, 1, g1);
  }
  return c.outline();
}

export function bird(frame: number, ramp = ['#0B2B5C', '#1C5BA8', '#4C9BE0', '#A9D6F8']) {
  const c = new Canvas(20, 16);
  c.ellipse(9, 9, 5, 3, ramp[2]).ellipse(14, 7, 2.6, 2.4, ramp[2]).poly([[5, 8], [0, 6], [0, 9], [5, 11]], ramp[1]);
  c.rect(7, 11, 5, 1, C.linen[2]).rect(17, 7, 2, 1, C.gold[1]).px(15, 6, C.line);
  if (frame === 0) c.poly([[6, 8], [11, 8], [7, 1], [4, 2]], ramp[1]).line(6, 3, 9, 7, ramp[3]);
  else if (frame === 1) c.poly([[6, 8], [11, 8], [6, 14], [3, 13]], ramp[1]).line(8, 8, 5, 12, ramp[3]);
  else c.rect(5, 8, 5, 2, ramp[1]).rect(8, 12, 1, 2, C.gold[1]).rect(10, 12, 1, 2, C.gold[1]);
  return c.outline();
}

export function fish(frame: number, ramp = ['#6B2410', '#D06A1C', '#F6A53A', '#FFE08A']) {
  const c = new Canvas(20, 12);
  c.ellipse(11, 6, 6, 3.4, ramp[2]).rect(7, 3, 6, 1, ramp[3]).rect(7, 8, 7, 1, ramp[1]);
  const flap = frame ? 1 : 0;
  c.poly([[6, 6], [1, 2 + flap], [2, 6], [1, 10 - flap]], ramp[1]).rect(9, 5, 1, 3, ramp[1]).px(14, 5, C.line).rect(10, 6, 2, 1, ramp[1]);
  return c.outline();
}
