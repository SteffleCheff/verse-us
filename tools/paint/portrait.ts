import { C, Canvas } from './canvas.ts';
import type { Look } from './people.ts';

export interface PortraitOptions {
  flip?: boolean;
  blink?: boolean;
  /** Where the front hand is, measured from the middle of the shoulders. */
  hand?: [number, number];
  otherHand?: [number, number];
  smile?: boolean;
  /** Drawn behind or in front of the arm, at the hand. */
  hold?: (c: Canvas, x: number, y: number) => void;
  /** Drawn on the shoulders, behind the head. */
  shoulders?: (c: Canvas, x: number, y: number) => void;
}

const W = 90;
const H = 84;

/** A large figure for the cards, cut off at the waist, looking to the right. x and y are the middle of the neck. */
export function portrait(card: Canvas, x: number, y: number, look: Look, options: PortraitOptions = {}) {
  const c = new Canvas(W, H);
  const skin = look.skin ?? C.skin;
  const [r0, r1, r2, r3] = look.robe;
  const cx = 42;
  const ny = 34;
  const young = look.child;

  const arm = (hand: [number, number], from: number, near: boolean) => {
    const [hx, hy] = [cx + hand[0], ny + 8 + hand[1]];
    const [sx, sy] = [cx + from, ny + 9];
    const [ex, ey] = [(sx + hx) / 2 + (near ? 1 : 0), Math.max((sy + hy) / 2 + 7, Math.min(sy, hy) + 5)];
    const sleeve = new Canvas(W, H);
    const tube = (x1: number, y1: number, x2: number, y2: number, r: number) => {
      for (let i = 0; i <= 12; i++) sleeve.ellipse(x1 + ((x2 - x1) * i) / 12, y1 + ((y2 - y1) * i) / 12, r, r, near ? r2 : r1);
    };
    tube(sx, sy, ex, ey, near ? 5.5 : 4.5);
    const [mx, my] = [ex + (hx - ex) * 0.45, ey + (hy - ey) * 0.45];
    tube(ex, ey, mx, my, near ? 4.6 : 4);
    sleeve.on([r2], (p) => p.line(sx - 3, sy - 2, ex - 4, ey - 2, r3, 2).line(sx + 3, sy + 4, ex + 3, ey + 4, r1, 2).line(ex, ey + 4, mx, my + 4, r1, 2));
    sleeve.line(mx, my, hx, hy, skin[2], 5).line(mx, my - 2, hx, hy - 2, skin[3], 1).line(mx, my + 2, hx, hy + 2, skin[1], 1);
    sleeve.rect(hx - 2, hy - 3, 6, 6, skin[2]).rect(hx - 1, hy - 3, 4, 2, skin[3]).rect(hx - 1, hy + 2, 5, 1, skin[1]).rect(hx + 1, hy, 3, 1, skin[1]);
    if (near) options.hold?.(c, hx, hy);
    c.draw(sleeve.outline(), 0, 0);
  };

  if (options.otherHand) arm(options.otherHand, 9, false);

  // Shoulders and chest: silhouette, then light patches, shadow side and folds.
  const body = new Canvas(W, H);
  const s = young ? 13 : 17;
  body.poly([[cx - 5, ny], [cx + 6, ny], [cx + s - 2, ny + 6], [cx + s, ny + 14], [cx + s - 2, ny + 28], [cx + s + 3, H], [cx - s - 4, H], [cx - s + 1, ny + 28], [cx - s, ny + 14], [cx - s + 2, ny + 6]], r2);
  body.on([r2], (p) => {
    p.poly([[cx + 7, ny + 3], [cx + s + 2, ny + 6], [cx + s + 5, H], [cx + 7, H], [cx + 5, ny + 26]], r1);
    p.poly([[cx - s, ny + 5], [cx - 8, ny + 3], [cx - 9, ny + 11], [cx - s, ny + 18]], r3);
    p.line(cx - 10, ny + 13, cx - 6, ny + 27, r3, 2).line(cx - 3, ny + 7, cx + 3, ny + 26, r1, 2).line(cx + 2, ny + 6, cx + 6, ny + 18, r1);
    p.rect(cx - 12, ny + 19, 3, 5, r1).rect(cx + 1, ny + 14, 2, 6, r3);
    p.line(cx - 9, ny + 33, cx - 13, H, r3, 2).line(cx - 3, ny + 33, cx - 5, H, r1, 2).line(cx + 4, ny + 33, cx + 5, H, r3).line(cx + 11, ny + 33, cx + 14, H, r0, 2);
  });
  body.poly([[cx - 3, ny], [cx + 5, ny], [cx + 1, ny + 8]], skin[1]);
  const belt = look.belt ?? C.wood;
  body.rect(cx - s, ny + 28, 2 * s, 4, null);
  body.poly([[cx - s + 1, ny + 27], [cx + s - 1, ny + 27], [cx + s, ny + 32], [cx - s, ny + 32]], belt[2]);
  body.rect(cx - s + 1, ny + 28, s, 1, belt[3]).rect(cx + 4, ny + 29, s - 5, 3, belt[1]).rect(cx, ny + 27, 4, 5, belt[1]);
  if (look.cloak) {
    const [k0, k1, k2, k3] = look.cloak;
    body.poly([[cx - 6, ny], [cx - s, ny + 5], [cx - s - 4, ny + 16], [cx - s - 7, H], [cx - 9, H], [cx - 6, ny + 20]], k2);
    body.on([k2], (p) => p.line(cx - s, ny + 7, cx - s - 3, H, k3, 2).line(cx - 10, ny + 8, cx - 12, H, k1, 2).line(cx - 6, ny + 4, cx - 9, H, k0));
  }
  c.draw(body.outline(), 0, 0);
  options.shoulders?.(c, cx, ny);

  // The head, 3/4 view.
  const head = new Canvas(W, H);
  const hy = ny - 27;
  head.rect(cx - 3, ny - 5, 8, 7, skin[1]);
  head.poly([[cx - 8, hy + 3], [cx + 7, hy + 2], [cx + 11, hy + 8], [cx + 11, hy + 17], [cx + 8, hy + 22], [cx + 3, hy + 25], [cx - 3, hy + 24], [cx - 8, hy + 18]], skin[2]);
  head.on([skin[2]], (p) => {
    p.rect(cx + 1, hy + 4, 9, 4, skin[3]).rect(cx + 3, hy + 12, 3, 4, skin[3]).rect(cx + 8, hy + 8, 3, 7, skin[3]);
    p.rect(cx - 9, hy + 10, 4, 12, skin[1]).rect(cx - 5, hy + 20, 8, 5, skin[1]);
  });
  head.rect(cx + 9, hy + 11, 3, 4, skin[3]).rect(cx + 9, hy + 15, 3, 1, skin[1]).px(cx + 8, hy + 13, skin[1]);
  const hair = look.hair ?? look.beard ?? C.brown;
  const eyes = (px: number) => {
    head.rect(px - 1, hy + 7, 4, 1, hair[0]);
    if (options.blink) return void head.rect(px, hy + 11, 3, 1, skin[0]);
    head.rect(px, hy + 9, 3, 1, C.line).rect(px, hy + 10, 3, 2, '#FFFFFF').rect(px + 1, hy + 10, 2, 2, '#3A1D0C').px(px + 1, hy + 10, C.line);
  };
  eyes(cx + 1);
  eyes(cx + 8 - (young ? 1 : 0));
  head.rect(cx + 5, hy + 19, 4, 1, skin[0]);
  if (options.smile !== false) head.px(cx + 4, hy + 18, skin[0]).px(cx + 9, hy + 18, skin[0]);
  if (look.beard) {
    const [b0, b1, b2, b3] = look.beard;
    head.poly([[cx - 8, hy + 13], [cx - 4, hy + 14], [cx - 1, hy + 17], [cx + 5, hy + 16], [cx + 11, hy + 17], [cx + 10, hy + 24], [cx + 5, hy + 30], [cx - 2, hy + 28], [cx - 7, hy + 22]], b2);
    head.on([b2], (p) => {
      p.poly([[cx - 9, hy + 13], [cx - 5, hy + 14], [cx - 1, hy + 29], [cx - 6, hy + 26]], b1);
      p.rect(cx + 1, hy + 21, 2, 4, b3).rect(cx + 5, hy + 23, 2, 4, b3).rect(cx + 8, hy + 19, 2, 3, b3).rect(cx + 3, hy + 24, 1, 5, b1).rect(cx - 3, hy + 19, 2, 3, b3).rect(cx + 2, hy + 28, 4, 2, b1);
    });
    head.rect(cx + 4, hy + 19, 5, 1, b0).rect(cx + 5, hy + 20, 3, 1, skin[1]).px(cx + 3, hy + 18, b0).px(cx + 9, hy + 18, b0);
  }
  if (look.scarf) {
    const [s0, s1, s2, s3] = look.scarf;
    head.poly([[cx - 6, hy - 3], [cx + 4, hy - 4], [cx + 9, hy], [cx + 11, hy + 6], [cx + 4, hy + 4], [cx - 4, hy + 6], [cx - 6, hy + 16], [cx - 5, ny + 8], [cx - 14, ny + 13], [cx - 13, hy + 14], [cx - 11, hy + 3]], s2);
    head.on([s2], (p) => {
      p.poly([[cx - 8, hy], [cx + 2, hy - 3], [cx + 1, hy], [cx - 7, hy + 4], [cx - 10, hy + 16], [cx - 12, hy + 14]], s3);
      p.line(cx - 7, hy + 8, cx - 8, ny + 12, s1, 2).line(cx - 11, hy + 18, cx - 12, ny + 12, s1).line(cx - 5, hy + 7, cx - 5, ny + 8, s0).line(cx + 3, hy + 3, cx + 11, hy + 5, s1, 1).line(cx - 2, hy + 4, cx + 2, hy + 3, s1);
    });
    if (look.beard) head.poly([[cx - 8, hy + 2], [cx + 10, hy + 1], [cx + 11, hy + 4], [cx - 8, hy + 5]], look.belt?.[2] ?? C.wood[2]);
    else head.poly([[cx - 4, hy + 6], [cx, hy + 4], [cx - 2, hy + 10], [cx - 4, hy + 16]], hair[1]);
  } else {
    const [h0, h1, h2, h3] = hair;
    head.poly([[cx - 7, hy - 2], [cx + 4, hy - 4], [cx + 10, hy], [cx + 11, hy + 6], [cx + 7, hy + 4], [cx + 4, hy + 6], [cx, hy + 4], [cx - 4, hy + 8], [cx - 5, hy + 13], [cx - 9, hy + 19], [cx - 12, hy + 14], [cx - 11, hy + 3]], h2);
    head.on([h2], (p) => {
      p.line(cx - 6, hy, cx + 2, hy - 2, h3, 2).line(cx - 9, hy + 4, cx - 9, hy + 10, h3).rect(cx + 5, hy - 1, 3, 2, h3);
      p.line(cx - 3, hy + 2, cx - 7, hy + 16, h1, 2).line(cx + 3, hy + 1, cx + 5, hy + 5, h1).rect(cx - 11, hy + 13, 3, 5, h0);
    });
    if (!look.beard) head.rect(cx - 7, hy + 13, 2, 4, skin[1]);
  }
  c.draw(head.outline(), 0, 0);
  if (options.hand) arm(options.hand, -11, true);
  card.draw(c, x - (options.flip ? W - 1 - cx : cx), y - ny, options.flip);
}

/** A simple card: scenery painted once, then four frames with blinking and small movements. */
export function cardFramesOf(paint: (c: Canvas, frame: number) => void, count = 4) {
  return Array.from({ length: count }, (_, frame) => {
    const c = new Canvas(156, 74);
    paint(c, frame);
    return c;
  });
}
