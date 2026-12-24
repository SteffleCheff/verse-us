import { C, Canvas, randomFrom, saveSheet } from './canvas.ts';
import { barley, bush, cloud, ground, hills, house, palm, sky, stones, tree } from './scenery.ts';

const ART = 'src/missions/ruth/art';

{
  const c = new Canvas(480, 270);
  sky(c, 70, C.sky, 2);
  cloud(c, 130, 24, 44);
  cloud(c, 330, 16, 52);
  hills(c, 68, 30, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 3, 90);
  hills(c, 78, 18, ['#8DA24A', '#A9BC5C', '#C8D67E'], 8, 100);
  house(c, 196, 76, 26, 18, 1);
  house(c, 226, 74, 20, 14, 2);
  house(c, 250, 77, 30, 20, 3);
  house(c, 284, 75, 22, 14, 4);
  for (let i = 0; i < 9; i++) tree(c, 60 + i * 47, 84, 17 + (i % 3) * 4, i);
  const stubble = ['#8A5A22', '#BC7F2C', '#DDA544', '#EFC468', '#FAE09A'];
  ground(c, 82, 270, stubble, 4, 0.05);
  const random = randomFrom(8);
  // Rows of short stubble.
  for (let y = 92; y < 268; y += 9)
    for (let x = (y % 2) * 3; x < 480; x += 5) {
      const h = 2 + Math.floor(random() * 3);
      if (random() < 0.8) c.rect(x + random() * 2, y - h, 1, h, stubble[random() < 0.5 ? 1 : 4]);
    }
  for (let row = 0; row < 7; row++) barley(c, 442 - row * 1.5, 480, 104 + row * 27, 32, row + 1);
  barley(c, 330, 480, 92, 17, 20);
  bush(c, 8, 262, 26, 3);
  c.save(`${ART}/field.png`);
}
{
  const c = new Canvas(480, 270);
  sky(c, 150, ['#1B1A4B', '#3C2A6E', '#7A3F86', '#C75D74', '#F0935A', '#F9C274'], 5);
  const random = randomFrom(4);
  for (let i = 0; i < 40; i++) c.px(random() * 480, random() * 70, '#FFF6D8');
  hills(c, 146, 34, ['#3A2A5E', '#4E3A74', '#6A4C86'], 6, 200);
  house(c, 20, 168, 60, 40, 5, true, ['#2A1C3C', '#4A3558', '#7A5668', '#A87A6E', '#C99A7E']);
  ground(c, 164, 270, ['#3E2530', '#6A4238', '#8C5C46', '#AA7856', '#C99A6C'], 4, 0.05);
  house(c, 292, 186, 130, 92, 7, true, ['#2F2038', '#5A3F55', '#94695F', '#CC9668', '#E8B984']);
  c.poly([[326, 186], [350, 186], [372, 226], [290, 226]], '#E8A85A');
  c.poly([[330, 186], [347, 186], [358, 210], [308, 210]], '#FBD078');
  stones(c, 0, 158, 292, 8, 12, 4, 3, ['#2F2038', '#4A3558', '#7A5668', '#94695F', '#A87A6E']);
  palm(c, 60, 206, 92, 1);
  bush(c, 452, 206, 40, 6);
  c.save(`${ART}/evening.png`);
}

const ear = (glint: boolean) => {
  const c = new Canvas(18, 12);
  c.line(2, 9, 9, 6, C.barley[2]).ellipse(12, 5, 3.6, 2, C.barley[2]);
  c.rect(9, 4, 2, 1, C.barley[4]).rect(12, 3, 2, 1, C.barley[4]).rect(11, 6, 3, 1, C.barley[1]).line(15, 3, 17, 1, C.barley[3]).line(15, 5, 17, 5, C.barley[3]);
  c.outline(C.barley[0]);
  if (glint) c.rect(12, 1, 1, 7, '#FFFFFF').rect(9, 4, 7, 1, '#FFFFFF');
  return c;
};
saveSheet(ART, 'ear', [ear(false), ear(true)]);

{
  const c = new Canvas(26, 30);
  for (let i = -6; i <= 6; i++) {
    c.line(13 + i * 0.5, 16, 13 + i, 28, C.barley[1 + ((i + 6) % 3)]).line(13 + i * 0.4, 16, 13 + i * 1.4, 6, C.barley[2]);
    c.rect(12 + i * 1.4, 2 + Math.abs(i) * 0.5, 2, 6, C.barley[i % 2 ? 3 : 4]);
  }
  c.rect(9, 15, 9, 3, C.wood[2]).rect(9, 15, 4, 1, C.wood[4]);
  c.outline(C.barley[0]).save(`${ART}/bundle.png`);
}

const basket = (fill: number, k = 1) => {
  const c = new Canvas(18 * k, 18 * k);
  for (let i = 0; i < fill * 3; i++) c.line(9 * k, 10 * k, (4 + ((i * 5) % 11)) * k, (7 - fill + (i % 3)) * k, C.barley[2 + (i % 3)], 2 * k);
  c.poly([[2 * k, 8 * k], [16 * k, 8 * k], [14 * k, 16 * k], [4 * k, 16 * k]], C.wood[3]);
  for (let y = 9 * k; y < 16 * k; y += 2) for (let x = 3 * k + (y % 4 ? 0 : 2); x < 15 * k; x += 4) c.rect(x, y, 2, 1, C.wood[4]).rect(x + 2, y + 1, 2, 1, C.wood[2]);
  c.rect(k, 8 * k, 16 * k, 2 * k, C.wood[4]).rect(k, 9 * k, 16 * k, k, C.wood[2]);
  return c.outline();
};
saveSheet(ART, 'basket', [0, 1, 2, 3, 4].map((fill) => basket(fill)));
saveSheet(ART, 'basket-big', [0, 1, 2, 3, 4].map((fill) => basket(fill, 2)));
