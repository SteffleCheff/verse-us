import { frog } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames } from './people.ts';
import { cardFramesOf } from './portrait.ts';

const ART = 'src/missions/frogs/art';
const lime = ['#B08A5A', '#D9B97F', '#EFD8A2', '#FBEFC9'];
const paints = ['#1C5BA8', '#C43A2B', '#F6CF55', '#2B8F94'];

/** A band of simple painted leaves and bars, as on the walls of rich Egyptian houses. */
function frieze(c: Canvas, x0: number, x1: number, y: number) {
  c.rect(x0, y, x1 - x0, 11, lime[3]).rect(x0, y, x1 - x0, 1, paints[1]).rect(x0, y + 10, x1 - x0, 1, paints[1]);
  for (let x = x0, i = 0; x < x1; x += 7, i++) {
    c.rect(x + 2, y + 3, 3, 6, paints[i % 4]).rect(x + 1, y + 5, 5, 3, paints[i % 4]).rect(x + 3, y + 2, 1, 7, lime[3]);
  }
}
function column(c: Canvas, x: number, y0: number, y1: number, w = 20) {
  c.rect(x, y0, w, y1 - y0, lime[2]).rect(x, y0, 3, y1 - y0, lime[3]).rect(x + w - 6, y0, 6, y1 - y0, lime[0]).rect(x + w - 9, y0, 3, y1 - y0, lime[1]);
  // A capital like a bundle of papyrus.
  c.poly([[x - 6, y0], [x + w + 6, y0], [x + w, y0 + 20], [x, y0 + 20]], C.green[2]);
  for (let i = 0; i < 6; i++) c.line(x - 4 + i * 5, y0 + 1, x + 1 + i * 3.4, y0 + 19, i % 2 ? paints[2] : C.green[1]);
  c.rect(x, y0 + 20, w, 3, paints[1]).rect(x, y0 + 24, w, 3, paints[0]).rect(x - 3, y1 - 6, w + 6, 6, lime[1]).rect(x - 3, y1 - 6, w + 6, 1, lime[3]);
  c.line(x - 1, y0 + 20, x - 1, y1 - 6, C.line).line(x + w, y0 + 20, x + w, y1 - 6, C.line);
}

{
  const c = new Canvas(480, 270);
  const random = randomFrom(5);
  c.rect(0, 0, 480, 112, lime[2]);
  for (let i = 0; i < 260; i++) c.rect(random() * 480, 16 + random() * 92, 3 + random() * 9, 1, random() < 0.5 ? lime[1] : lime[3]);
  c.rect(0, 0, 480, 7, paints[0]).rect(0, 7, 480, 2, paints[2]);
  frieze(c, 0, 480, 9);
  frieze(c, 0, 480, 88);
  c.rect(0, 100, 480, 12, lime[1]).rect(0, 100, 480, 1, lime[0]);
  // Two open doorways and a window; the sky behind them comes from the game.
  for (const x of [92, 340]) {
    c.rect(x - 6, 26, 60, 86, paints[1]).rect(x - 4, 28, 56, 84, lime[3]).rect(x, 32, 48, 80, C.wood[1]);
    for (let y = 34; y < 112; y++) for (let i = 2; i < 46; i++) c.pixels[y * 480 + x + i] = null;
    c.rect(x + 2, 84, 44, 28, C.green[1]);
    for (let i = 0; i < 22; i++) c.line(x + 3 + i * 2, 100, x + 2 + i * 2 + (random() - 0.5) * 5, 66 + random() * 18, C.green[2 + (i % 2)]);
  }
  c.rect(208, 30, 64, 42, paints[1]).rect(210, 32, 60, 38, lime[3]);
  for (let y = 35; y < 67; y++) for (let x = 213; x < 267; x++) c.pixels[y * 480 + x] = null;
  for (const x of [230, 248]) c.rect(x, 35, 2, 32, C.wood[1]);
  for (const x of [28, 172, 290, 432]) column(c, x, 0, 116);
  // Floor of large tiles that get bigger toward the front.
  for (let y = 112, row = 0, h = 10; y < 270; y += h, h += 3, row++) {
    const w = 26 + row * 7;
    for (let x = -((row * 19) % w); x < 480; x += w) {
      const tone = ['#C98F5C', '#D9A06A', '#D3975F'][Math.floor(random() * 3)];
      c.rect(x, y, w, h, tone).rect(x, y, w, 1, '#E8BC88').rect(x, y + h - 1, w, 1, '#9A643A').rect(x + w - 1, y, 1, h, '#9A643A');
      if (random() < 0.5) c.rect(x + 3 + random() * w * 0.5, y + 2 + random() * (h - 5), 6, 1, '#E8BC88');
    }
  }
  c.save(`${ART}/room.png`);
}
{
  // A bed with legs like a lion's, a purple blanket and a head rest.
  const c = new Canvas(92, 52);
  c.rect(6, 22, 80, 7, C.wood[3]).rect(6, 22, 80, 1, C.gold[2]).rect(6, 28, 80, 2, C.wood[1]);
  for (const x of [8, 78]) c.rect(x, 29, 6, 16, C.wood[2]).rect(x - 1, 43, 8, 4, C.gold[1]).rect(x, 29, 1, 14, C.wood[4]);
  c.rect(82, 6, 5, 24, C.wood[2]).rect(82, 6, 5, 2, C.gold[2]);
  c.poly([[14, 14], [74, 12], [80, 23], [82, 38], [10, 38], [10, 22]], C.purple[2]).rect(12, 16, 62, 3, C.purple[3]);
  for (const x of [22, 36, 52, 66]) c.line(x, 18, x - 2, 37, C.purple[1]);
  c.rect(10, 35, 72, 3, C.gold[2]).rect(62, 8, 14, 7, C.linen[2]).rect(62, 8, 14, 2, C.linen[3]);
  c.outline().save(`${ART}/bed.png`);
}
{
  const c = new Canvas(70, 62);
  c.poly([[8, 58], [10, 28], [20, 12], [35, 6], [50, 12], [60, 28], [62, 58]], '#B0673C').on(['#B0673C'], (p) => {
    p.poly([[8, 58], [10, 28], [20, 12], [30, 8], [20, 30], [18, 58]], '#D08A58').poly([[62, 58], [60, 28], [50, 12], [46, 12], [52, 30], [52, 58]], '#7E4426');
    for (let i = 0; i < 24; i++) p.rect((i * 29) % 60, 8 + ((i * 17) % 48), 5, 1, i % 2 ? '#8E5130' : '#E0A070');
  });
  c.ellipse(35, 44, 13, 12, '#2A120A').rect(22, 44, 27, 14, '#2A120A').ellipse(35, 52, 9, 5, '#E0412F').ellipse(35, 54, 6, 3, '#FFD977');
  c.rect(26, 2, 18, 6, '#7E4426').ellipse(35, 3, 6, 2, '#2A120A').outline().save(`${ART}/oven.png`);
}
{
  const c = new Canvas(78, 34);
  c.poly([[4, 10], [74, 10], [68, 28], [10, 28]], C.wood[2]).rect(4, 9, 71, 4, C.wood[3]).rect(4, 9, 71, 1, C.wood[4]);
  c.ellipse(39, 9, 28, 6, '#F3E3C0').ellipse(32, 7, 14, 3, '#FFF8E4').rect(44, 12, 14, 2, '#D9C08E');
  for (const y of [17, 23]) c.line(8, y, 70, y, C.wood[1]);
  c.rect(14, 28, 6, 4, C.wood[1]).rect(58, 28, 6, 4, C.wood[1]).outline().save(`${ART}/trough.png`);
}
{
  // A cloth that covers one place for a while.
  const c = new Canvas(96, 36);
  c.poly([[8, 6], [88, 6], [94, 32], [2, 32]], C.linen[2]).rect(10, 6, 76, 3, C.linen[3]);
  for (let i = 0; i < 9; i++) c.line(12 + i * 9, 9, 8 + i * 10, 31, C.linen[i % 2 ? 1 : 3]);
  for (let i = 0; i < 12; i++) c.rect(4 + i * 8, 29, 4, 3, paints[i % 2]);
  c.outline().save(`${ART}/cloth.png`);
}
saveSheet(ART, 'servant', personFrames({ ...looks.servant, item: (c, x, y) => c.line(x, y - 4, x + 4, y + 10, C.wood[3]).poly([[x + 2, y + 9], [x + 7, y + 8], [x + 10, y + 16], [x + 2, y + 16]], C.barley[2]).line(x + 4, y + 10, x + 5, y + 15, C.barley[1]) }));

/** One big round frog, close up. */
function bigFrog(c: Canvas, x: number, y: number, blink: boolean, puff: number) {
  const f = new Canvas(156, 74);
  const [g0, g1, g2, g3, g4] = C.green;
  f.ellipse(x, y, 29 + puff, 19, g2).ellipse(x - 24, y + 11, 11, 8, g2).ellipse(x + 24, y + 11, 11, 8, g2).ellipse(x, y - 13, 21, 11, g2);
  f.ellipse(x - 12, y - 24, 8, 8, g2).ellipse(x + 12, y - 24, 8, 8, g2);
  f.on([g2], (p) => {
    p.ellipse(x - 8, y - 16, 14, 6, g3).ellipse(x - 14, y - 28, 5, 3, g4).ellipse(x + 10, y - 28, 5, 3, g4).ellipse(x - 26, y + 7, 7, 3, g3).ellipse(x + 22, y + 7, 7, 3, g3);
    p.ellipse(x + 4, y + 9, 22, 12, '#C9DE8A').ellipse(x, y + 6, 18, 8, '#E3EFB0');
    p.rect(x + 25, y - 8, 6, 20, g1).rect(x - 20, y - 6, 4, 3, g1).rect(x - 25, y - 1, 4, 3, g1).rect(x + 19, y - 5, 4, 3, g1);
  });
  for (const side of [-12, 12]) {
    if (blink) f.rect(x + side - 5, y - 24, 11, 2, g0);
    else f.ellipse(x + side, y - 24, 5.5, 5.5, C.line).rect(x + side - 3, y - 28, 3, 3, '#FFFFFF').rect(x + side + 2, y - 22, 2, 2, '#8FA8C8');
  }
  f.line(x - 14, y - 8, x - 7, y - 5, g0).line(x - 7, y - 5, x + 7, y - 5, g0).line(x + 7, y - 5, x + 14, y - 8, g0).rect(x - 3, y - 14, 1, 1, g0).rect(x + 3, y - 14, 1, 1, g0);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) f.ellipse(x + side * (20 + i * 5), y + 19, 3, 2, g3);
  c.draw(f.outline(), 0, 0);
}
saveCard(
  'frogs',
  cardFramesOf((c, frame) => {
    c.rect(0, 0, 156, 74, lime[2]);
    const random = randomFrom(3);
    for (let i = 0; i < 80; i++) c.rect(random() * 156, 12 + random() * 40, 3 + random() * 6, 1, random() < 0.5 ? lime[1] : lime[3]);
    c.rect(0, 0, 156, 3, paints[0]);
    frieze(c, 0, 156, 3);
    c.rect(116, 18, 30, 24, paints[1]).rect(118, 20, 26, 20, '#57B9F2').rect(118, 33, 26, 7, C.green[2]).rect(130, 20, 2, 20, C.wood[1]);
    column(c, 98, 0, 56, 12);
    c.rect(0, 50, 156, 24, '#D3975F').rect(0, 50, 156, 1, '#9A643A');
    for (let x = 0; x < 156; x += 22) c.rect(x, 50, 1, 24, '#9A643A');
    // Oven at the back left, trough on the right, the bed in front.
    c.poly([[4, 52], [6, 32], [18, 22], [30, 32], [32, 52]], '#B0673C').ellipse(18, 44, 6, 6, '#2A120A').ellipse(18, 48, 4, 2, '#F6A53A');
    c.poly([[110, 52], [152, 52], [148, 64], [114, 64]], C.wood[2]).rect(110, 51, 43, 2, C.wood[4]).ellipse(131, 51, 15, 3, '#F3E3C0');
    c.rect(0, 60, 104, 14, C.purple[2]).rect(0, 60, 104, 3, C.purple[3]).rect(0, 72, 104, 2, C.gold[2]);
    for (let x = 8; x < 104; x += 14) c.line(x, 63, x - 2, 71, C.purple[1]);
    const small = (x: number, y: number, k: number) => c.draw(frog((frame + k) % 4 === 0 ? 1 : 0), x, y - ((frame + k) % 4 === 0 ? 2 : 0), k % 2 === 1);
    small(8, 14, 0);
    small(122, 38, 1);
    small(138, 40, 2);
    small(112, 60, 3);
    small(86, 48, 2);
    small(2, 48, 1);
    bigFrog(c, 58, 50, frame === 2, frame % 2);
  }),
);
