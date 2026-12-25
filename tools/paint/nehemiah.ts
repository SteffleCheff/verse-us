import { C, Canvas, randomFrom, saveSheet } from './canvas.ts';
import { cloud, ground, hills, palm, rock, sky, stones } from './scenery.ts';

const ART = 'src/missions/nehemiah/art';
const earth = ['#9A6E45', '#B98A58', '#D3A873', '#E6C592', '#F3DDB4'];

{
  // The land outside the city, seen over the broken wall.
  const c = new Canvas(480, 270);
  sky(c, 100, C.sky, 4);
  cloud(c, 40, 34, 50);
  cloud(c, 340, 26, 64);
  hills(c, 96, 26, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 14, 110);
  hills(c, 116, 16, ['#7E9A54', '#96B064', '#B2C67C'], 4, 90);
  ground(c, 106, 200, ['#6F8C48', '#86A356', '#9DB868', '#B4CB7E', '#CBDC98'], 5, 0.05);
  for (const [x, h] of [[96, 34], [250, 30], [392, 36]]) palm(c, x, 128, h, x);
  c.save(`${ART}/city.png`);
}
{
  // The street in the city, the lowest row of stones, and the towers that still stand.
  const c = new Canvas(480, 174);
  ground(c, 112, 174, earth, 5, 0.06);
  stones(c, 0, 94, 480, 20, 28, 10, 3);
  c.rect(0, 93, 480, 1, C.stone[4]).rect(0, 113, 480, 2, C.stone[0]);
  for (const x of [0, 408]) {
    stones(c, x, 14, 72, 100, 24, 10, x + 2);
    for (let i = 0; i < 4; i++) stones(c, x + 2 + i * 18, 6, 12, 9, 12, 9, i);
    c.rect(x, 13, 72, 1, C.line).rect(x === 0 ? 71 : x, 13, 1, 81, C.line).rect(x, 113, 72, 2, C.stone[0]);
    c.rect(x + 28, 40, 14, 20, '#2B2234').rect(x + 26, 38, 18, 2, C.stone[4]);
  }
  const random = randomFrom(9);
  for (let i = 0; i < 12; i++) rock(c, 80 + random() * 320, 120 + random() * 6, 8 + random() * 8, 5 + random() * 3, i);
  c.save(`${ART}/front.png`);
}
saveSheet(ART, 'blocks', [0, 1, 2].map((k) => {
  const c = new Canvas(56, 17);
  stones(c, 0, 0, 56, 17, 28, 9, k + 5);
  return c.rect(0, 0, 56, 1, C.stone[4]);
}));
{
  const c = new Canvas(26, 14);
  c.rect(1, 1, 24, 12, C.stone[3]).rect(1, 1, 24, 2, C.stone[4]).rect(1, 10, 24, 3, C.stone[2]).outline().save(`${ART}/stone.png`);
}
{
  const c = new Canvas(16, 22);
  c.poly([[1, 21], [8, 1], [15, 21]], '#D8402E').rect(7, 8, 2, 7, '#FFFFFF').rect(7, 17, 2, 2, '#FFFFFF').outline().save(`${ART}/danger.png`);
}
{
  const c = new Canvas(16, 14);
  c.rect(5, 1, 6, 6, '#FCDA4F').poly([[1, 6], [15, 6], [8, 13]], '#FCDA4F').outline().save(`${ART}/arrow.png`);
}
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

