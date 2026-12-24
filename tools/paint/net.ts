import { fish } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, ground, hills, rock, sky, water } from './scenery.ts';

const ART = 'src/missions/net/art';
const dawn = ['#3F78C4', '#7DB0E2', '#F2C9A6', '#FCE7C2'];
const sea = ['#0F4F94', '#1F6FB8', '#57A8DC', '#BFE4F4'];
const sand = ['#B8896F', '#D9A878', '#F0CB97', '#F8DDAE', '#FFF0CC'];
const silver = ['#33506B', '#5F86A3', '#A9C7D6', '#EAF6FA'];
const peter: Look = { robe: C.teal, hair: C.brown, beard: C.brown, belt: C.wood };

/** The net with its fish: x and y are the middle. */
function net(c: Canvas, x: number, y: number, rx: number, ry: number, frame: number) {
  const n = new Canvas(c.w, c.h);
  n.ellipse(x, y, rx, ry, silver[0]);
  const random = randomFrom(4);
  for (let i = 0; i < (rx * ry) / 34; i++) {
    const [angle, far] = [random() * 7, Math.sqrt(random()) * 0.86];
    const [fx, fy] = [x + Math.cos(angle) * far * rx + ((i + frame) % 3) - 1, y + Math.sin(angle) * far * ry];
    n.on([silver[0], ...silver.slice(1)], (p) => p.draw(fish((i + frame) % 2, silver), fx - 10, fy - 6, i % 2 === 0));
  }
  n.on([C.line, ...silver], (p) => {
    for (let i = -rx - ry; i < rx + ry; i += 13) p.line(x + i, y - ry, x + i + ry * 2, y + ry, C.wood[3]).line(x + i, y - ry, x + i - ry * 2, y + ry, C.wood[3]);
  });
  for (let i = 0; i < 12; i++) n.rect(x + Math.cos(i * 0.524) * rx - 1, y + Math.sin(i * 0.524) * ry - 1, 3, 3, C.wood[3]);
  c.draw(n.outline(), 0, 0);
}

function boat(c: Canvas, x: number, y: number, w: number, h: number) {
  const b = new Canvas(c.w, c.h);
  b.poly([[x, y], [x + 9, y + 4], [x + w - 16, y + 4], [x + w, y - 4], [x + w - 13, y + h], [x + 13, y + h]], C.wood[2]);
  b.on([C.wood[2]], (p) => {
    for (let j = 9; j < h; j += 5) p.rect(x, y + j, w, 1, C.wood[1]).rect(x, y + j + 1, w, 1, C.wood[3]);
    p.rect(x, y + h - 4, w, 4, C.wood[1]);
    for (let i = 24; i < w - 14; i += 26) p.rect(x + i, y, 1, h, C.wood[1]);
  });
  b.line(x + 1, y + 1, x + 10, y + 4, C.wood[4], 2).rect(x + 9, y + 4, w - 24, 2, C.wood[4]).line(x + w - 16, y + 4, x + w - 1, y - 3, C.wood[4], 2);
  c.draw(b.outline(), 0, 0);
}

function fire(c: Canvas, x: number, y: number, frame: number) {
  c.ellipse(x, y, 13, 4, C.wood[0]);
  for (let i = 0; i < 9; i++) c.rect(x - 11 + i * 2.5, y - 2 + (i % 3), 3, 2, (i + frame) % 3 ? '#E8502A' : '#FFC04A');
  c.rect(x - 4 + frame * 3, y - 6, 2, 4, '#FFC04A').rect(x + 3 - frame * 2, y - 5, 2, 3, '#F6823A');
  c.draw(fish(0, silver), x - 10, y - 13);
  for (const i of [0, 1]) c.ellipse(x + 21 + i * 7, y + 1 - i * 2, 4, 3, C.line).ellipse(x + 21 + i * 7, y - i * 2, 3, 2, C.barley[1]).rect(x + 19 + i * 7, y - 2 - i * 2, 3, 1, C.barley[3]);
}

{
  const c = new Canvas(480, 110);
  sky(c, 92, dawn, 5);
  hills(c, 92, 30, ['#7C7FB4', '#9C9ACB', '#BDB4D8'], 6, 100);
  water(c, 92, 110, 3, sea);
  c.save(`${ART}/sky.png`);
}
{
  // Repeats without a seam: bars that leave on the right come in on the left.
  const c = new Canvas(240, 170, sea[1]);
  const random = randomFrom(5);
  for (let i = 0; i < 760; i++) {
    const y = random() * 170;
    const [x, w, tone] = [random() * 240, 4 + random() * (4 + y / 14), sea[random() < 0.45 ? 2 : random() < 0.85 ? 0 : 3]];
    c.rect(x, y, w, 1, tone).rect(x - 240, y, w, 1, tone);
  }
  c.save(`${ART}/sea.png`);
}
{
  const c = new Canvas(330, 196);
  const back = new Canvas(330, 196);
  hills(back, 34, 24, ['#5E8A4A', '#7BA85A', '#A0C878'], 9, 60);
  ground(back, 40, 196, sand, 7, 0.05);
  for (let y = 0; y < 196; y++) {
    const edge = Math.round(48 + Math.sin(y / 13) * 6 - y * 0.16 + (y < 40 ? (40 - y) * 0.9 : 0));
    for (let x = edge; x < 330; x++) c.px(x, y, back.get(x, y));
    if (y >= 40) c.rect(edge - 5, y, 6, 1, '#FFFFFF').rect(edge - 11, y, 4, 1, y % 3 ? sea[3] : '#FFFFFF').rect(edge + 1, y, 8, 1, sand[1]);
  }
  for (const [x, y, w] of [[130, 50, 24], [222, 48, 20]]) rock(c, x, y, w, w * 0.6, x);
  for (const [x, y, w] of [[104, 50, 20], [170, 50, 24]]) bush(c, x, y, w, x);
  c.save(`${ART}/beach.png`);
}
{
  const c = new Canvas(150, 36);
  boat(c, 2, 6, 146, 27);
  c.save(`${ART}/boat.png`);
}
saveSheet(ART, 'full', [0, 1, 2].map((frame) => {
  const c = new Canvas(80, 40);
  net(c, 40, 20, 36, 16, frame);
  return c;
}));
// The empty net in the air, wide open.
{
  const c = new Canvas(60, 30);
  c.ellipse(30, 15, 27, 12, C.wood[4]).ellipse(30, 15, 25, 10, null);
  for (let i = -40; i < 40; i += 7) for (let k = -10; k <= 10; k++) for (const x of [30 + i + k, 30 + i - k]) if (((x - 30) / 25) ** 2 + (k / 10) ** 2 < 1) c.px(x, 15 + k, C.wood[4]);
  c.save(`${ART}/open.png`);
}
saveSheet(ART, 'peter', personFrames(peter));
saveSheet(ART, 'swimmer', [0, 1].map((frame) => {
  const c = new Canvas(30, 22);
  const p = personFrames(peter)[9];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) c.px(x + 2, y + 1 + frame, p.get(x, y));
  for (let i = 0; i < 6; i++) c.rect(i * 5, 16 + ((i + frame) % 2), 5, 2, '#FFFFFF');
  return c;
}));
saveSheet(ART, 'fire', [0, 1, 2].map((frame) => {
  const c = new Canvas(50, 22);
  fire(c, 16, 16, frame);
  return c;
}));

saveCard(
  'net',
  cardFramesOf((c, frame) => {
    sky(c, 34, dawn, 6);
    hills(c, 34, 14, ['#7C7FB4', '#9C9ACB', '#BDB4D8'], 5, 40);
    water(c, 34, 74, 3, sea, frame * 3);
    c.poly([[118, 40], [130, 33], [156, 31], [156, 44], [126, 43]], sand[2]).rect(130, 34, 26, 2, sand[3]).rect(120, 42, 36, 1, '#FFFFFF');
    c.rect(141, 33, 6, 2, C.wood[0]).rect(142, 31 - (frame % 2), 2, 3 + (frame % 2), '#FFC04A').rect(145, 32, 1, 2, '#E8502A');
    portrait(c, 38, 36, { ...looks.man, robe: C.teal }, {
      blink: frame === 2,
      hand: [25, 8],
      otherHand: [29, 4],
      hold: (p, x, y) => p.line(x - 6, y - 3, x + 20, y + 16, C.wood[4], 2),
    });
    net(c, 104, 60, 37, 14, frame % 3);
    c.line(68, 47, 76, 53, C.wood[4], 2);
    boat(c, -14, 56, 88, 26);
  }),
);
