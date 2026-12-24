import { C, Canvas, saveCard, saveSheet } from './canvas.ts';
import { personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { ground, stones } from './scenery.ts';

const ART = 'src/missions/oil/art';
const wall = ['#6E4A3A', '#A87652', '#CE9C6C', '#E2B988', '#F0D2A4'];
const floor = ['#7C5238', '#9A6A46', '#B4855C', '#C79C70', '#DDB98C'];
const clay = ['#5A2814', '#8C4422', '#BC6A36', '#DB935A', '#F0BE8C'];
const oil = ['#B8780E', '#F0AE1E', '#FFD75A', '#FFF2B0'];

const mother: Look = { robe: C.purple, scarf: C.linen, hair: C.brown };
const son: Look = { robe: C.green, hair: C.brown, child: true };
const brother: Look = { robe: C.red, hair: C.night, child: true, belt: C.gold };

/** A clay jar: x is the middle, y the ground. */
function jar(c: Canvas, x: number, y: number, w: number, h: number, ramp = clay) {
  const body = new Canvas(c.w, c.h);
  const [r0, r1, r2, r3, r4] = ramp;
  const neck = Math.round(h * 0.24);
  body.ellipse(x, y - (h - neck) / 2, w / 2, (h - neck) / 2, r2).rect(x - w * 0.28, y - 2, w * 0.56, 2, r1);
  body.rect(x - w * 0.24, y - h + 1, w * 0.48, neck + 3, r2).rect(x - w * 0.34, y - h, w * 0.68, 3, r3);
  body.on([r2], (p) => {
    p.rect(x + w * 0.2, y - h, w, h, r1).rect(x + w * 0.36, y - h * 0.6, w, h, r0);
    p.rect(x - w * 0.36, y - h * 0.56, Math.max(2, w * 0.14), h * 0.3, r3).rect(x - w * 0.32, y - h * 0.5, Math.max(1, w * 0.07), h * 0.14, r4);
    p.rect(x - w, y - h * 0.42, w * 2, 1, r1).rect(x - w, y - h * 0.34, w * 2, 1, r3);
  });
  c.draw(body.outline(), 0, 0);
}

function lamp(c: Canvas, x: number, y: number, frame = 0) {
  c.ellipse(x, y, 6, 3, clay[2]).rect(x - 5, y - 2, 8, 1, clay[3]).rect(x + 5, y - 3, 3, 2, clay[1]);
  c.rect(x + 6, y - 8 - (frame % 2), 2, 5 + (frame % 2), oil[2]).rect(x + 6, y - 5, 2, 2, '#FFFFFF');
}

{
  const c = new Canvas(480, 270);
  stones(c, 0, 0, 480, 152, 26, 12, 6, wall);
  c.rect(0, 0, 480, 9, C.wood[1]).rect(0, 9, 480, 2, C.wood[0]);
  for (let x = 12; x < 480; x += 48) c.rect(x, 0, 10, 16, C.wood[2]).rect(x, 0, 2, 16, C.wood[3]).rect(x + 9, 0, 1, 16, C.wood[0]);
  c.rect(0, 148, 480, 4, wall[0]);
  ground(c, 152, 270, floor, 8, 0.05);
  c.rect(0, 152, 480, 2, floor[0]);
  // The door is shut.
  c.rect(38, 60, 54, 92, C.wood[0]).rect(41, 63, 48, 89, C.wood[2]);
  for (let x = 41; x < 89; x += 9) c.rect(x, 63, 1, 89, C.wood[1]).rect(x + 1, 63, 1, 89, C.wood[3]);
  c.rect(41, 76, 48, 5, C.wood[1]).rect(41, 128, 48, 5, C.wood[1]).rect(36, 100, 58, 7, C.wood[3]).rect(36, 105, 58, 2, C.wood[0]);
  // A high window with light that falls into the room.
  for (const x of [150, 330]) {
    c.rect(x - 2, 38, 34, 30, wall[0]).rect(x, 40, 30, 26, C.sky[2]).rect(x, 40, 30, 8, C.sky[1]).rect(x + 4, 52, 12, 3, '#FFFFFF');
    c.rect(x + 9, 40, 2, 26, C.wood[1]).rect(x + 20, 40, 2, 26, C.wood[1]).rect(x - 3, 66, 36, 3, wall[4]);
    for (let y = 0; y < 30; y++) if (y % 3 !== 2) c.on(floor, (p) => p.rect(x + 8 + y * 0.9, 162 + y, 34 + y * 0.5, 1, floor[4]));
  }
  // A woven hanging, a niche with bowls, and herbs that dry under the beams.
  c.rect(208, 28, 68, 3, C.wood[1]).rect(208, 28, 68, 1, C.wood[3]).rect(212, 31, 60, 62, C.red[1]);
  for (const [y, h, color] of [[33, 5, C.gold[1]], [42, 8, C.teal[2]], [54, 5, C.linen[2]], [63, 8, C.blue[2]], [75, 5, C.gold[1]], [84, 4, C.linen[2]]] as const) c.rect(212, y, 60, h, color);
  for (let x = 214; x < 270; x += 8) c.rect(x, 44, 4, 4, C.gold[2]).rect(x + 2, 65, 4, 4, C.linen[3]).rect(x, 93, 2, 5, C.red[2]);
  c.rect(270, 31, 2, 62, C.red[0]);
  c.rect(104, 88, 34, 28, C.wood[0]).rect(106, 90, 30, 26, '#5A3A2C').rect(102, 116, 38, 3, wall[4]);
  c.ellipse(114, 113, 6, 3, clay[2]).rect(109, 110, 10, 2, clay[3]).ellipse(128, 112, 5, 4, clay[1]).rect(124, 108, 8, 2, clay[3]);
  for (const x of [300, 312, 324]) {
    c.rect(x, 16, 1, 8, C.wood[3]);
    for (let i = 0; i < 7; i++) c.line(x, 23, x - 4 + (i % 5) * 2, 30 + (i % 3) * 2, i % 2 ? C.green[2] : C.olive[2]);
  }
  // Shelf with a lamp and folded cloth, and a mat for the full jars.
  c.rect(394, 82, 66, 4, C.wood[3]).rect(394, 86, 66, 2, C.wood[0]).rect(400, 88, 3, 8, C.wood[1]).rect(450, 88, 3, 8, C.wood[1]);
  lamp(c, 410, 79);
  c.rect(430, 76, 20, 6, C.teal[2]).rect(430, 76, 20, 1, C.teal[3]).rect(432, 71, 16, 5, C.red[2]).rect(432, 71, 16, 1, C.red[3]);
  const mat = new Canvas(480, 270);
  mat.rect(334, 170, 134, 58, '#C99A4E');
  for (let y = 170; y < 228; y += 4) for (let x = 334; x < 468; x += 8) mat.rect(x + (y % 8 ? 4 : 0), y, 4, 2, '#E3BC74').rect(x + (y % 8 ? 0 : 4), y + 2, 4, 1, '#A87838');
  for (let y = 171; y < 228; y += 3) mat.rect(331, y, 3, 1, '#E3BC74').rect(468, y, 3, 1, '#E3BC74');
  c.draw(mat, 0, 0);
  // The mother's round rug.
  c.ellipse(238, 190, 46, 13, C.red[1]).ellipse(238, 189, 42, 11, C.red[2]).ellipse(238, 189, 32, 8, C.gold[1]).ellipse(238, 189, 28, 6.5, C.red[2]);
  c.save(`${ART}/room.png`);
}

// Small, medium and large, each empty and full.
export const jarSizes = [[16, 20], [21, 26], [27, 32]] as const;
saveSheet(
  ART,
  'jars',
  [0, 1].flatMap((full) =>
    jarSizes.map(([w, h]) => {
      const c = new Canvas(32, 36);
      jar(c, 16, 34, w, h);
      if (full) c.rect(16 - w * 0.26, 34 - h, w * 0.52, 2, oil[2]).rect(16 - w * 0.2, 34 - h, w * 0.2, 1, oil[3]);
      return c;
    }),
  ),
);

const pourer = personFrames(mother);
/** The mother holds her small jar level, or tips it. */
saveSheet(
  ART,
  'mother',
  [0, 1, 2, 3].map((i) => {
    const c = new Canvas(40, 38);
    c.draw(pourer[i < 2 ? 8 : 9], 2, 4);
    const j = new Canvas(16, 18);
    jar(j, 8, 16, 11, 14, C.barley.map((_, k) => ['#3A1A10', '#6B2E1A', '#96502A', '#C07A48', '#E0A878'][k]));
    if (i < 2) c.draw(j, 15, 9 + i);
    else {
      const tipped = new Canvas(18, 16);
      for (let y = 0; y < 18; y++) for (let x = 0; x < 16; x++) tipped.px(17 - y, x, j.get(x, y));
      c.draw(tipped, 20, 3 + (i % 2));
    }
    return c;
  }),
);
saveSheet(ART, 'son', personFrames(son));
saveSheet(ART, 'brother', personFrames(brother));

saveCard(
  'oil',
  cardFramesOf((c, frame) => {
    stones(c, 0, 0, 156, 62, 18, 9, 4, wall);
    ground(c, 60, 74, floor, 5, 0.08);
    c.rect(0, 59, 156, 2, wall[0]);
    c.rect(100, 6, 26, 20, wall[0]).rect(102, 8, 22, 16, C.sky[2]).rect(110, 8, 1, 16, C.wood[1]).rect(117, 8, 1, 16, C.wood[1]);
    lamp(c, 142, 30, frame);
    c.rect(132, 33, 22, 3, C.wood[3]).rect(132, 36, 22, 1, C.wood[0]);
    for (const [x, y, w, h] of [[126, 70, 24, 28], [146, 73, 20, 24], [106, 73, 17, 20]] as const) {
      jar(c, x, y, w, h);
      c.rect(x - w * 0.26, y - h, w * 0.52, 2, oil[2]);
    }
    portrait(c, 40, 41, mother, {
      blink: frame === 3,
      hand: [27, 1],
      hold: (p, x, y) => {
        const j = new Canvas(30, 30);
        jar(j, 15, 27, 18, 24, ['#3A1A10', '#6B2E1A', '#96502A', '#C07A48', '#E0A878']);
        const tipped = new Canvas(30, 30);
        for (let b = 0; b < 30; b++) for (let a = 0; a < 30; a++) tipped.px(29 - b, a, j.get(a, b));
        p.draw(tipped, x - 8, y - 15);
      },
    });
    // The oil flows into the big jar.
    const x = 85;
    c.rect(x, 48, 3, 6, oil[1]).rect(x, 48, 1, 6, oil[3]);
    jar(c, 86, 76, 30, 25);
    c.rect(78, 51, 16, 2, oil[2]).rect(79 + frame * 3, 51, 4, 1, oil[3]);
    c.rect(x, 41, 3, 11, oil[1]).rect(x + (frame % 2), 41, 1, 11, oil[3]);
  }),
);
