import { animals, beast } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { cloud, ground, hills, house, rock, sky, stones } from './scenery.ts';

const ART = 'src/missions/nehemia/art';
const earth = ['#9A6E45', '#B98A58', '#D3A873', '#E6C592', '#F3DDB4'];
const SIZE = 44;

{
  const c = new Canvas(480, 270);
  sky(c, 90, C.sky, 4);
  cloud(c, 50, 22, 50);
  cloud(c, 330, 14, 64);
  hills(c, 80, 30, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 14, 110);
  for (let i = 0; i < 15; i++) house(c, 6 + i * 33, 112, 28, 22 + ((i * 7) % 4) * 7, i + 2);
  stones(c, 0, 106, 480, 108, 26, 12, 8);
  c.rect(0, 102, 480, 6, C.stone[4]).rect(0, 108, 480, 1, C.stone[1]).rect(0, 212, 480, 3, C.stone[0]);
  ground(c, 214, 270, earth, 5, 0.06);
  const random = randomFrom(9);
  for (let i = 0; i < 12; i++) rock(c, random() * 480, 220 + random() * 8, 8 + random() * 10, 5 + random() * 4, i);
  c.save(`${ART}/wall.png`);
}

/** Stones cut in seven shapes. None of them looks the same after a turn. */
const shapes: [number, number][][] = [
  [[4, 40], [4, 6], [40, 40]],
  [[4, 40], [4, 18], [22, 4], [40, 18], [40, 40]],
  [[4, 40], [4, 4], [20, 4], [20, 22], [40, 22], [40, 40]],
  [[4, 40], [4, 4], [14, 4], [14, 22], [30, 22], [30, 4], [40, 4], [40, 40]],
  [[4, 40], [13, 8], [31, 8], [40, 40]],
  [[4, 40], [4, 28], [16, 28], [16, 16], [28, 16], [28, 4], [40, 4], [40, 40]],
  [[4, 40], [6, 22], [13, 12], [22, 9], [31, 12], [38, 22], [40, 40]],
];
/** A quarter turn to the right. */
const turned = (points: [number, number][], turns: number): [number, number][] => (turns === 0 ? points : turned(points.map(([x, y]) => [SIZE - y, x]), turns - 1));

function stoneOf(points: [number, number][], seed: number) {
  const c = new Canvas(SIZE, SIZE).poly(points, C.stone[3]);
  const random = randomFrom(seed);
  c.on([C.stone[3]], (p) => {
    for (let i = 0; i < 34; i++) p.rect(random() * SIZE, random() * SIZE, 3 + random() * 6, 1, C.stone[random() < 0.6 ? 4 : 2]);
  });
  // Light from the upper left, shadow at the lower right.
  const plain = c.copy();
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      if (!plain.get(x, y)) continue;
      if (!plain.get(x, y + 2) || !plain.get(x + 2, y)) c.px(x, y, C.stone[2]);
      if (!plain.get(x, y - 2) || !plain.get(x - 2, y)) c.px(x, y, '#FFF3D6');
    }
  return c.outline();
}
function gapOf(points: [number, number][]) {
  const c = new Canvas(SIZE, SIZE).poly(points, '#2B2234');
  const plain = c.copy();
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (plain.get(x, y) && (!plain.get(x, y - 3) || !plain.get(x - 3, y))) c.px(x, y, '#160906');
  return c.outline('#8A5A4A');
}
const all = shapes.flatMap((points, i) => [0, 1, 2, 3].map((turns) => ({ points: turned(points, turns), seed: i * 4 + turns })));
saveSheet(ART, 'stones', all.map(({ points, seed }) => stoneOf(points, seed)));
saveSheet(ART, 'gaps', all.map(({ points }) => gapOf(points)));
saveSheet(ART, 'marks', all.map(({ points }) => {
  const c = new Canvas(SIZE, SIZE).poly(points, '#FFFFFF').outline('#FCDA4F');
  c.pixels.forEach((color, i) => { if (color === '#FFFFFF') c.pixels[i] = null; });
  return c;
}));
{
  const c = new Canvas(70, 40);
  c.rect(6, 18, 56, 6, C.wood[2]).rect(6, 18, 56, 1, C.wood[4]).line(62, 20, 69, 14, C.wood[2], 2);
  for (const x of [18, 50]) c.ellipse(x, 30, 8, 8, C.wood[1]).ellipse(x, 30, 5, 5, C.wood[3]).rect(x - 1, 22, 2, 17, C.wood[1]).rect(x - 8, 29, 17, 2, C.wood[1]);
  rock(c, 20, 18, 22, 13, 3);
  rock(c, 44, 18, 24, 15, 5);
  c.outline().save(`${ART}/cart.png`);
}
{
  // A watchman's spear, only carried.
  const c = new Canvas(5, 44);
  c.rect(2, 6, 1, 38, C.wood[3]).poly([[0, 7], [2.5, 0], [5, 7]], C.gray[2]).outline().save(`${ART}/spear.png`);
}
{
  const c = new Canvas(18, 10);
  c.line(1, 5, 9, 6, C.linen[1], 2).line(9, 6, 14, 3, C.linen[2], 4).rect(14, 0, 3, 6, C.linen[3]).outline().save(`${ART}/horn.png`);
}

saveCard(
  'nehemia',
  cardFramesOf((c, frame) => {
    sky(c, 36, ['#26377E', '#4A5CA8', '#8F7FC0', '#E3A9A0'], 6);
    for (const [x, y, k] of [[14, 6, 0], [48, 10, 1], [92, 5, 2], [120, 11, 3], [146, 4, 0], [70, 16, 1]]) if (k !== frame) c.rect(x, y, 2, 2, '#FFF6D0');
    for (let i = 0; i < 5; i++) house(c, 60 + i * 21, 36, 18, 12 + ((i * 5) % 3) * 4, i + 3, i % 2 === 0);
    stones(c, 0, 34, 156, 40, 22, 10, 4);
    c.rect(0, 32, 156, 3, C.stone[4]);
    // The gap that this stone will fill.
    c.rect(72, 34, 30, 20, C.stone[0]).rect(72, 34, 30, 2, C.line);
    const y = 26 - [0, 1, 2, 1][frame];
    const block = new Canvas(156, 74);
    stones(block, 73, y, 28, 19, 28, 19, 2);
    c.draw(block.outline(), 0, 0);
    portrait(c, 46, 36, looks.nehemiah, { blink: frame === 2, hand: [26, 1 - [0, 1, 2, 1][frame]] });
    portrait(c, 126, 42, { ...looks.harvester, cloak: undefined }, { flip: true, hand: [27, -4 - [0, 1, 2, 1][frame]], blink: frame === 1 });
    c.draw(beast(animals.fox, frame === 3 ? 1 : 0), 74, 74 - animals.fox.h);
  }),
);
