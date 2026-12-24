import { fish } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, sky, water } from './scenery.ts';

const ART = 'src/missions/bread/art';
const grass = ['#4C7A2A', '#66962F', '#80AF3C', '#9AC44E', '#B8DA6C'];
const evening = ['#4C74B8', '#8FB0DC', '#F3C89A', '#FCE3B4'];
const lake = ['#2A5FA0', '#4384C4', '#8CC0E2', '#E4F2F4'];
const silver = ['#33506B', '#5F86A3', '#A9C7D6', '#EAF6FA'];

function loaf(c: Canvas, x: number, y: number) {
  c.ellipse(x, y, 6, 4, C.line).ellipse(x, y, 5, 3, C.barley[1]).rect(x - 3, y - 2, 5, 1, C.barley[3]).px(x - 1, y, C.barley[0]).px(x + 2, y - 1, C.barley[0]);
}
/** A basket, x is the middle, y the ground. */
function basket(c: Canvas, x: number, y: number, w: number, h: number, food?: 'bread' | 'fish') {
  if (food === 'bread') for (const [dx, dy] of [[-w * 0.28, 0], [w * 0.28, 0], [0, -2], [-w * 0.14, -5], [w * 0.16, -5]]) loaf(c, x + dx, y - h + dy);
  if (food === 'fish') for (const [dx, dy] of [[-4, -2], [4, -4], [0, -7]]) c.draw(fish(0, silver), x + dx - 10, y - h + dy - 5, dx > 0);
  const b = new Canvas(c.w, c.h);
  b.poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.38, y], [x - w * 0.38, y]], C.wood[3]);
  b.on([C.wood[3]], (p) => {
    for (let j = 0; j < h; j += 3) for (let i = -w / 2; i < w / 2; i += 6) p.rect(x + i + (j % 2 ? 3 : 0), y - h + j, 3, 2, C.wood[2]).rect(x + i + (j % 2 ? 0 : 3), y - h + j, 3, 1, C.wood[4]);
  });
  b.rect(x - w / 2 - 1, y - h, w + 2, 3, C.wood[4]).rect(x - w / 2 - 1, y - h + 2, w + 2, 1, C.wood[1]);
  c.draw(b.outline(), 0, 0);
}

{
  const c = new Canvas(480, 270);
  sky(c, 78, evening, 6);
  for (const [x, y, w] of [[60, 18, 46], [200, 10, 34], [372, 22, 52]]) cloud(c, x, y, w, '#FFF3DC', '#E8C9B8');
  c.ellipse(420, 52, 12, 12, '#FFE9A8').ellipse(420, 52, 9, 9, '#FFFBE6');
  hills(c, 78, 26, ['#8A7FB0', '#A898C4', '#C8B6D4'], 5, 96);
  water(c, 78, 112, 4, lake);
  hills(c, 112, 16, ['#5C8A3C', '#78A648', '#98C45E'], 12, 130);
  ground(c, 108, 270, grass, 9, 0.05);
  const random = randomFrom(12);
  for (let i = 0; i < 120; i++) {
    const [x, y] = [random() * 480, 124 + random() * 144];
    c.rect(x, y, 1, 3, grass[4]).rect(x + 2, y + 1, 1, 2, grass[4]);
    if (i % 5 === 0) c.rect(x, y - 1, 2, 2, ['#FFFFFF', '#FFD94F', '#E8705A'][i % 3]);
  }
  // Many more people sit far away.
  const robes = [C.red[2], C.teal[2], C.blue[2], C.purple[2], C.linen[1], C.olive[2]];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 46; i++) {
    const x = 90 + i * 8.4 + (row % 2) * 4 + random() * 2;
    if (i % 9 === 8) continue;
    const y = 106 + row * 5;
    c.rect(x, y, 4, 4, robes[Math.floor(random() * 6)]).rect(x + 1, y - 2, 2, 2, random() < 0.6 ? C.linen[2] : C.brown[2]);
  }
  for (const [x, y, w] of [[18, 116, 34], [58, 112, 24], [470, 118, 36]]) bush(c, x, y, w, x);
  // The cloth for bread and fish.
  c.rect(14, 126, 68, 98, C.linen[1]).rect(15, 127, 66, 96, C.linen[2]);
  for (let y = 130; y < 222; y += 8) c.rect(15, y, 66, 1, C.blue[3]);
  c.rect(15, 127, 66, 2, C.linen[3]);
  c.save(`${ART}/meadow.png`);
}
{
  const people: Look[][] = [
    [looks.man, looks.woman, looks.child],
    [looks.naomi, looks.sister, looks.harvester],
    [looks.shepherd, looks.child, looks.woman],
    [looks.harvester2, looks.naomi, looks.sister],
  ];
  // Four families, each sitting, and with arms up.
  saveSheet(ART, 'group', people.flatMap((family) => [0, 1].map((happy) => {
    const c = new Canvas(66, 42);
    c.ellipse(33, 36, 31, 5, grass[1]);
    family.forEach((look, i) => {
      const f = personFrames(look);
      const body = f[happy && i !== 1 ? 9 : 11];
      c.draw(body, i * 20 + 1, i === 1 ? 8 : 3, i === 2);
    });
    return c;
  })));
}
saveSheet(ART, 'boat', [0, 1].map((i) => {
  const c = new Canvas(30, 26);
  c.line(14, 3, 14, 19, C.wood[1]).poly([[15, 4], [15, 16], [24 + i, 16]], C.linen[2]).line(15, 4, 24 + i, 16, C.linen[1]).poly([[13, 6], [13, 16], [6, 16]], C.linen[1]);
  return c.poly([[3, 18], [27, 18], [23, 23], [7, 23]], C.wood[2]).rect(3, 18, 25, 1, C.wood[3]).outline();
}));
saveSheet(ART, 'food', (['bread', 'fish'] as const).map((food) => {
  const c = new Canvas(28, 24);
  if (food === 'bread') for (const [x, y] of [[9, 14], [19, 14], [14, 9]]) loaf(c, x, y);
  else c.draw(fish(0, silver), 4, 4).draw(fish(1, silver), 4, 11, true);
  return c;
}));
saveSheet(ART, 'basket', ([undefined, 'bread', 'fish'] as const).map((food) => {
  const c = new Canvas(44, 34);
  basket(c, 22, 32, food ? 36 : 28, 16, food);
  return c;
}));
saveSheet(ART, 'full', [0].map(() => {
  const c = new Canvas(30, 24);
  basket(c, 15, 22, 22, 11, 'bread');
  return c;
}));

saveCard(
  'bread',
  cardFramesOf((c, frame) => {
    sky(c, 30, evening, 6);
    hills(c, 30, 12, ['#8A7FB0', '#A898C4', '#C8B6D4'], 5, 38);
    ground(c, 32, 74, grass, 4, 0.07);
    const random = randomFrom(3);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) c.rect(66 + i * 6 + row * 2, 34 + row * 5 - ((i + frame) % 7 === 0 ? 1 : 0), 4, 4, [C.red[2], C.teal[2], C.blue[2], C.purple[2], C.linen[1]][Math.floor(random() * 5)]).rect(67 + i * 6 + row * 2, 32 + row * 5 - ((i + frame) % 7 === 0 ? 1 : 0), 2, 2, C.linen[2]);
    basket(c, 104, 72, 34, 15, 'bread');
    basket(c, 142, 73, 30, 14, 'fish');
    portrait(c, 38, 42, looks.man, {
      blink: frame === 2,
      hand: [20, 9],
      otherHand: [24, 5],
      hold: (p, x, y) => {
        for (const [dx, dy] of [[-3, -4], [6, -5], [2, -9]]) p.ellipse(x + dx, y + dy, 7, 4, C.line).ellipse(x + dx, y + dy, 6, 3, C.barley[1]).rect(x + dx - 3, y + dy - 2, 5, 1, C.barley[3]);
      },
    });
  }),
);
