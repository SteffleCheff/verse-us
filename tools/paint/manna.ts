import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { ground, hills, rock, sky } from './scenery.ts';

const ART = 'src/missions/manna/art';
const sand = ['#A8743E', '#C9975A', '#DDB377', '#EBCB95', '#F7E2B8'];
const morning = ['#3E7FCB', '#7FB4E6', '#F4CFA8', '#FBE6C4'];
const cloth = ['#4A3428', '#7A5840', '#A67E5C', '#C9A27C', '#E6C8A0'];

/** An open tent of woven cloth: x is the middle, y the ground. */
function tent(c: Canvas, x: number, y: number, w: number, h: number, stripe: string) {
  const t = new Canvas(c.w, c.h);
  const half = w / 2;
  t.poly([[x - half, y], [x - half * 0.7, y - h * 0.62], [x, y - h], [x + half * 0.7, y - h * 0.62], [x + half, y]], cloth[2]);
  t.on([cloth[2]], (p) => {
    p.poly([[x, y - h], [x + half * 0.7, y - h * 0.62], [x + half, y], [x + half * 0.3, y]], cloth[1]);
    p.poly([[x - half * 0.68, y - h * 0.62], [x, y - h], [x - half * 0.1, y - h * 0.8], [x - half * 0.7, y - h * 0.4]], cloth[3]);
    for (let i = -3; i < 4; i++) p.line(x, y - h, x + i * half * 0.32, y, i % 2 ? cloth[1] : cloth[3]);
    p.line(x - half, y - h * 0.24, x + half, y - h * 0.24, stripe, 2).line(x - half, y - h * 0.5, x + half, y - h * 0.5, stripe, 1);
  });
  t.poly([[x - w * 0.17, y], [x - w * 0.05, y - h * 0.56], [x + w * 0.06, y - h * 0.56], [x + w * 0.19, y]], '#2A1810');
  t.line(x - w * 0.17, y, x - w * 0.05, y - h * 0.56, cloth[4]).line(x + w * 0.19, y, x + w * 0.06, y - h * 0.56, cloth[4]);
  t.rect(x - 1, y - h - 4, 2, 5, C.wood[3]);
  c.draw(t.outline(), 0, 0);
}

/** White flakes, a small, a middle and a large heap. */
function flakes(c: Canvas, x: number, y: number, size: number, seed: number) {
  const random = randomFrom(seed);
  c.ellipse(x, y, 5 + size * 3, 2 + size, '#C6A273');
  for (let i = 0; i < 6 + size * 7; i++) {
    const [angle, far] = [random() * 7, Math.sqrt(random())];
    const [px, py] = [x + Math.cos(angle) * far * (4 + size * 3), y - 1 + Math.sin(angle) * far * (1 + size)];
    c.rect(px - 1, py, 3, 2, '#D8DCE8').rect(px - 1, py - 1, 2, 2, '#FFFFFF');
  }
}

{
  const c = new Canvas(480, 270);
  sky(c, 92, morning, 6);
  hills(c, 88, 34, ['#A5789A', '#C598A8', '#DDB8B4'], 7, 118);
  hills(c, 104, 22, ['#B07C50', '#CB9A68', '#E0B988'], 13, 130);
  ground(c, 102, 270, sand, 11, 0.05);
  const stripes = [C.red[2], C.teal[2], C.blue[2], C.olive[2], C.purple[2]];
  for (let i = 0; i < 13; i++) tent(c, 110 + i * 30 + (i % 3) * 4, 110 + (i % 2) * 4, 30, 20, stripes[i % 5]);
  for (let i = 0; i < 10; i++) rock(c, 150 + i * 34, 124 + (i * 7) % 8, 8 + (i % 3) * 3, 5 + (i % 2) * 2, i, sand);
  tent(c, 62, 172, 128, 86, C.red[2]);
  const random = randomFrom(9);
  for (let i = 0; i < 90; i++) c.rect(random() * 480, 124 + random() * 144, 2, 1, i % 2 ? sand[4] : sand[1]);
  c.save(`${ART}/camp.png`);
}
saveSheet(
  ART,
  'flakes',
  [1, 2, 3].flatMap((size) =>
    [0, 1].map((glint) => {
      const c = new Canvas(32, 16);
      flakes(c, 16, 9, size, size * 5);
      if (glint) c.rect(13 + size, 5, 1, 5, '#FFFFFF').rect(11 + size, 7, 5, 1, '#FFFFFF');
      return c;
    }),
  ),
);

saveCard(
  'manna',
  cardFramesOf((c, frame) => {
    sky(c, 36, morning, 6);
    c.ellipse(132, 13, 9, 9, '#FFF0A0').ellipse(132, 13, 7, 7, '#FFFFFF');
    hills(c, 34, 14, ['#A5789A', '#C598A8', '#DDB8B4'], 5, 48);
    ground(c, 38, 74, sand, 4, 0.07);
    tent(c, 86, 46, 30, 22, C.teal[2]);
    tent(c, 116, 44, 26, 18, C.blue[2]);
    tent(c, 142, 48, 34, 24, C.red[2]);
    for (const [x, y, size] of [[82, 58, 2], [104, 53, 1], [148, 60, 2], [124, 68, 3], [92, 71, 2]] as const) flakes(c, x, y, size, x);
    if (frame !== 3) c.rect(80 + frame * 22, 54 + frame * 5, 1, 5, '#FFFFFF').rect(78 + frame * 22, 56 + frame * 5, 5, 1, '#FFFFFF');
    portrait(c, 38, 42, looks.sister, {
      blink: frame === 2,
      hand: [19, 11],
      otherHand: [23, 6],
      hold: (p, x, y) => {
        p.ellipse(x + 3, y - 4, 13, 6, C.wood[1]).ellipse(x + 3, y - 6, 11, 4, '#D8DCE8');
        for (let i = 0; i < 9; i++) p.rect(x - 6 + i * 2, y - 9 + (i % 3), 3, 2, '#FFFFFF');
        p.rect(x - 9, y - 3, 25, 3, C.wood[3]).rect(x - 8, y, 23, 5, C.wood[2]).rect(x - 5, y + 2, 17, 1, C.wood[1]);
      },
    });
  }),
);
