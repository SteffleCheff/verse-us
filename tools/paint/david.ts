import { animals, beast } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, house, rock, sky, tree } from './scenery.ts';

const ART = 'src/missions/david/art';
const grass = ['#3F7A2E', '#5C9A38', '#7DB848', '#9ACB5E', '#BFE08A'];

{
  const c = new Canvas(480, 270);
  sky(c, 60, C.sky, 12);
  cloud(c, 40, 20, 44);
  cloud(c, 260, 14, 56);
  hills(c, 60, 28, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 41, 90);
  hills(c, 70, 20, ['#5E9040', '#7CAB4E', '#9CC563'], 17, 100);
  for (let i = 0; i < 5; i++) house(c, 200 + i * 20, 66 + (i % 2) * 2, 18, 11 + (i % 3) * 2, i + 1);
  ground(c, 70, 270, grass, 15, 0.05);
  // A path comes down from the village, and a brook runs through the corner.
  for (let y = 76; y < 122; y++) {
    const x = 246 + Math.sin(y / 9) * 7 + (y - 76) * 0.12;
    const w = 5 + (y - 76) * 0.16;
    c.rect(x - w / 2, y, w, 1, y % 5 === 0 ? '#C9A468' : '#DDBE84');
  }
  for (let y = 192; y < 270; y++) {
    const x = 482 - (y - 192) * 1.4 + Math.sin(y / 8) * 5;
    const w = 34 + (y - 192) * 0.3;
    c.rect(x - 2, y, w + 4, 1, '#8A6A3C').rect(x, y, w, 1, C.sky[1]);
    if (y % 5 === 0) c.rect(x + 5 + (y % 4) * 6, y, 8, 1, C.sky[3]);
    if (y % 5 === 2) c.rect(x + 12 + (y % 3) * 5, y, 6, 1, C.sky[2]);
  }
  // The pasture in the middle: lighter grass, flowers and small stones around it.
  const random = randomFrom(6);
  for (let i = 0; i < 2600; i++) {
    const [a, r] = [random() * Math.PI * 2, Math.sqrt(random())];
    c.rect(240 + Math.cos(a) * r * 104, 170 + Math.sin(a) * r * 52, 3 + random() * 6, 1, grass[random() < 0.6 ? 3 : 4]);
  }
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    rock(c, 240 + Math.cos(a) * 110, 172 + Math.sin(a) * 57, 7 + (i % 3) * 2, 5, i);
  }
  for (let i = 0; i < 60; i++) c.rect(random() * 480, 90 + random() * 176, 2, 2, ['#FFFFFF', '#F6CF55', '#E8705A'][i % 3]);
  for (const [x, y, s] of [[10, 110, 40], [30, 150, 34], [6, 206, 40], [472, 120, 40], [452, 160, 32], [474, 214, 42]]) bush(c, x, y, s, x + y);
  for (const [x, y, size] of [[70, 84, 24], [118, 82, 20], [150, 80, 16], [330, 80, 16], [360, 84, 24], [44, 100, 34], [420, 112, 46]] as const) tree(c, x, y, size, x);
  // High grass and flowers stand in tufts, not everywhere.
  for (const [mx, my] of [[96, 128], [70, 188], [112, 236], [190, 246], [312, 244], [376, 176], [300, 98], [176, 98], [404, 204], [24, 240]] as const) {
    for (let i = 0; i < 16; i++) {
      const [x, y] = [mx + (random() - 0.5) * 34, my + (random() - 0.5) * 12];
      c.rect(x, y - 4, 1, 5, grass[0]).rect(x + 1, y - 3, 1, 4, grass[4]);
      if (i % 3 === 0) c.rect(x - 1, y - 6, 3, 3, ['#FFFFFF', '#F6CF55', '#E8705A', '#B58AE0'][(i / 3 + mx) % 4 | 0]).px(x, y - 5, '#C98A1C');
    }
  }
  // David's place in the shade: a blanket, a bag and his harp.
  c.poly([[388, 116], [430, 116], [438, 128], [382, 128]], C.red[1]);
  for (let x = 388; x < 434; x += 7) c.line(x, 117, x - 3, 127, C.gold[1]);
  const things = new Canvas(480, 270);
  things.ellipse(396, 118, 6, 5, C.wood[3]).rect(392, 113, 8, 2, C.wood[1]).line(394, 113, 398, 108, C.wood[1]);
  things.line(410, 122, 408, 104, C.wood[3]).line(411, 122, 409, 104, C.wood[2]).line(424, 122, 427, 104, C.wood[3]).line(425, 122, 428, 104, C.wood[2]);
  things.rect(406, 104, 24, 2, C.wood[4]).rect(409, 120, 17, 5, C.wood[3]).rect(409, 120, 17, 1, C.wood[4]);
  for (let x = 412; x < 424; x += 3) things.line(x, 106, x, 120, C.linen[3]);
  c.draw(things.outline(), 0, 0);
  c.save(`${ART}/pasture.png`);
}
// David with his staff in every frame.
saveSheet(ART, 'david', personFrames({ ...looks.david, item: (c, x, y) => c.line(x + 1, y - 11, x + 1, Math.min(32, y + 9), C.wood[3]).line(x + 1, y - 11, x + 3, y - 12, C.wood[3]) }));

/** A lion or bear that gently holds a sheep by the wool. */
for (const name of ['lion', 'bear'] as const) {
  saveSheet(
    ART,
    `${name}-carrying`,
    [2, 3, 4, 5].map((frame) => {
      const c = new Canvas(56, 32);
      c.draw(beast(animals[name], frame), 0, 32 - animals[name].h);
      c.draw(beast(animals.sheep, 0), 30, 9);
      return c;
    }),
  );
}

saveCard(
  'david',
  cardFramesOf((c, frame) => {
    sky(c, 34, C.sky, 8);
    cloud(c, 100 + frame, 10, 34);
    hills(c, 36, 18, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 6, 50);
    hills(c, 48, 16, ['#5E9040', '#7CAB4E', '#9CC563'], 19, 60);
    ground(c, 44, 74, grass, 3, 0.07);
    c.draw(beast(animals.lion, frame === 2 ? 1 : 0), 120, 25, true);
    bush(c, 146, 53, 30, 4);
    for (const [x, y, k] of [[88, 40, 0], [110, 50, 1], [80, 54, 2]]) c.draw(beast(animals.sheep, (frame + k) % 4 === 0 ? 1 : 0), x, y, k === 1);
    portrait(c, 42, 34, { ...looks.david, short: false }, {
      blink: frame === 1,
      hand: [20, 4],
      hold: (p, x, y) => p.line(x + 1, y - 36, x + 1, 84, C.wood[1], 4).line(x, y - 36, x, 84, C.wood[3], 2).line(x + 1, y - 36, x + 7, y - 39, C.wood[2], 3).rect(x - 2, y - 2, 7, 5, C.skin[2]).rect(x - 1, y - 2, 5, 1, C.skin[3]),
    });
  }),
);
