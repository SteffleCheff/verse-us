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
  for (const x of [70, 118, 360, 410]) tree(c, x, 84, 24, x);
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
