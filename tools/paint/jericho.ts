import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, person } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, house, palm, rock, sky, stones } from './scenery.ts';

const ART = 'src/missions/jericho/art';
const earth = ['#A8743F', '#C98F52', '#E2B071', '#F0CB92', '#F8DFB4'];

{
  const c = new Canvas(480, 270);
  sky(c, 130, ['#0C7DE5', '#57B9F2', '#ABD0F9', '#F8DFB4'], 8);
  cloud(c, 60, 30, 54);
  cloud(c, 300, 22, 66);
  hills(c, 128, 46, ['#A98FA8', '#C4AABB', '#DCC5CC'], 21, 160);
  c.save(`${ART}/sky.png`);
}
{
  // The wall repeats without a seam: every tower is 160 wide points from the next.
  const c = new Canvas(480, 124);
  // Roofs and palms of the city look over the wall.
  for (let i = 0; i < 2; i++) {
    house(c, 114 + i * 160, 30, 30, 22, 3 + i);
    house(c, 150 + i * 160, 30, 24, 16 + i * 2, 6 + i);
    palm(c, 190 + i * 160, 34, 28, i + 1);
  }
  stones(c, 0, 26, 480, 98, 24, 10, 12);
  c.rect(0, 24, 480, 4, C.stone[4]).rect(0, 28, 480, 1, C.stone[1]);
  for (let x = 0; x < 480; x += 16) {
    c.rect(x + 2, 17, 10, 8, C.stone[3]).rect(x + 2, 17, 10, 1, C.stone[4]).rect(x + 11, 17, 1, 8, C.stone[1]);
  }
  for (let i = 0; i < 3; i++) {
    const x = 50 + i * 160;
    const t = new Canvas(480, 124);
    stones(t, x, 8, 60, 116, 20, 10, 30 + i);
    t.rect(x + 46, 8, 14, 116, null);
    stones(t, x + 46, 8, 14, 116, 14, 10, 40 + i, [C.stone[0], C.stone[0], C.stone[1], C.stone[2], C.stone[2]]);
    for (let k = 0; k < 4; k++) t.rect(x + k * 16, 0, 11, 9, C.stone[3]).rect(x + k * 16, 0, 11, 1, C.stone[4]);
    t.rect(x + 20, 34, 8, 14, C.stone[0]).rect(x + 21, 35, 6, 13, '#1C121C');
    c.draw(t.outline(), 0, 0);
  }
  c.save(`${ART}/wall.png`);
}
{
  const c = new Canvas(480, 120);
  ground(c, 0, 120, earth, 6, 0.06);
  c.rect(0, 0, 480, 1, earth[0]);
  c.save(`${ART}/ground.png`);
}
{
  // Plants and stones at the edge of the road, close to the eye.
  const c = new Canvas(480, 40);
  for (const [x, size] of [[60, 34], [196, 26], [330, 40], [428, 24]]) bush(c, x, 36, size, x);
  for (const [x, w] of [[120, 18], [260, 24], [388, 16]]) rock(c, x, 38, w, w * 0.6, x);
  const random = randomFrom(3);
  for (let i = 0; i < 70; i++) {
    const x = 4 + random() * 470;
    c.line(x, 39, x + (i % 5) - 2, 31 + random() * 5, i % 2 ? C.olive[2] : C.barley[2]);
  }
  c.save(`${ART}/edge.png`);
}
{
  const c = new Canvas(480, 44);
  const random = randomFrom(4);
  for (let i = 0; i < 90; i++) {
    const size = 12 + random() * 20;
    rock(c, random() * 480, 26 + (i / 90) * 18, size, size * 0.6, i);
  }
  c.save(`${ART}/rubble.png`);
}

const horn = (c: Canvas, x: number, y: number) => c.line(x, y, x + 3, y - 1, C.wood[3], 1).line(x + 3, y - 1, x + 6, y - 4, C.wood[4], 2).rect(x + 6, y - 7, 3, 4, C.wood[4]);
const march = [
  { bob: 0, front: [5, 0], back: [-6, 1] },
  { bob: 1, front: [1, 0], back: [-1, 2] },
  { bob: 0, front: [-5, 1], back: [5, 0] },
  { bob: 1, front: [-1, 2], back: [1, 0] },
] as { bob: number; front: [number, number]; back: [number, number] }[];
saveSheet(ART, 'horn-blower', march.map((pose) => person({ ...looks.priest, item: horn }, { ...pose, hand: [7, 0], bend: 0 })));
saveSheet(ART, 'bearer', march.map((pose) => person(looks.priest, { ...pose, hand: [4, -2], bend: 0 })));
saveSheet(ART, 'armed', march.map((pose) => person({ ...looks.soldier, item: (c, x, y) => c.line(x + 1, y - 14, x + 1, 31, C.wood[3]).rect(x, y - 17, 3, 3, C.gray[2]) }, { ...pose, hand: [5, 4], bend: 0 })));
{
  // On the way the ark was covered with a blue cloth (Numbers 4:5, 6).
  const c = new Canvas(64, 26);
  c.rect(0, 15, 64, 2, C.gold[2]).rect(0, 17, 64, 1, C.gold[1]);
  c.poly([[16, 6], [48, 6], [50, 24], [14, 24]], C.blue[2]).rect(16, 6, 32, 2, C.blue[3]);
  for (const x of [20, 27, 35, 42]) c.line(x, 9, x - 1, 23, C.blue[1]);
  for (const x of [23, 31, 39]) c.line(x, 8, x, 22, C.blue[3]);
  c.outline().save(`${ART}/ark.png`);
}
/** The signs that come along the line: a foot, four arrows, and lips that stay closed. */
const round = (fill: string, light: string, draw: (c: Canvas) => void) => {
  const c = new Canvas(28, 28).ellipse(13.5, 13.5, 12, 12, fill).ellipse(12.5, 11, 8, 5, light).ellipse(13.5, 14.5, 10, 9, fill);
  draw(c);
  return c.outline();
};
const arrow = (turns: number) => (c: Canvas) => {
  const spin = ([x, y]: [number, number]): [number, number] => (turns === 0 ? [x, y] : turns === 1 ? [y, 27 - x] : turns === 2 ? [27 - x, 27 - y] : [27 - y, x]);
  c.poly(([[6, 11], [14, 11], [14, 6], [22, 13.5], [14, 21], [14, 16], [6, 16]] as [number, number][]).map(spin), '#FFFFFF');
};
saveSheet(ART, 'signs', [
  round('#E0412F', '#FF8A70', (c) => c.ellipse(12, 11, 4, 5, '#FFFFFF').ellipse(13, 20, 3, 3, '#FFFFFF').rect(9, 14, 5, 6, '#FFFFFF').rect(16, 8, 2, 3, '#FFFFFF')),
  ...[0, 1, 2, 3].map((turns) => round('#1C5BA8', '#4C9BE0', arrow(turns))),
round('#6B6B7A', '#A2A2AE', (c) => c.ellipse(13.5, 13, 8.5, 8.5, '#ECBF85').rect(6, 4, 15, 4, C.wood[1]).rect(9, 10, 2, 3, C.line).rect(16, 10, 2, 3, C.line).rect(9, 17, 10, 1, C.skin[0]).rect(12, 13, 4, 12, C.skin[0]).rect(13, 14, 2, 11, '#FFF3D6')),
]);

saveCard(
  'jericho',
  cardFramesOf((c, frame) => {
    sky(c, 34, ['#0C7DE5', '#57B9F2', '#ABD0F9', '#F8DFB4'], 4);
    cloud(c, 6 + frame, 7, 26);
    stones(c, 30, 14, 126, 46, 16, 7, 7);
    c.rect(30, 13, 126, 2, C.stone[4]);
    for (let x = 32; x < 156; x += 12) c.rect(x, 8, 7, 6, C.stone[3]).rect(x, 8, 7, 1, C.stone[4]);
    for (const x of [48, 118]) {
      const t = new Canvas(156, 74);
      stones(t, x, 5, 26, 54, 13, 7, x);
      for (let k = 0; k < 3; k++) t.rect(x + k * 10, 0, 6, 6, C.stone[3]);
      c.draw(t.rect(x + 10, 18, 5, 9, C.stone[0]).outline(), 0, 0);
    }
    ground(c, 54, 74, earth, 5, 0.08);
    palm(c, 14, 56, 30);
    bush(c, 26, 58, 16, 4);
    // Five priests further back, then two large ones: seven in all.
    [4, 3, 2, 1, 0].forEach((k) => {
      const step = person({ ...looks.priest, item: horn }, { ...march[(frame + k) % 4], hand: [7, 0], bend: 0 });
      c.draw(step, -4 + k * 11, 34 + (k % 2));
    });
    const blow = (p: Canvas, x: number, y: number) =>
      p.line(x - 3, y - 1, x + 5, y - 2, C.line, 5).line(x + 5, y - 2, x + 11, y - 8, C.line, 7).line(x + 11, y - 8, x + 13, y - 15, C.line, 8).rect(x + 9, y - 20, 10, 5, C.line)
        .line(x - 3, y - 1, x + 5, y - 2, C.wood[2], 3).line(x + 5, y - 2, x + 11, y - 8, C.wood[3], 5).line(x + 11, y - 8, x + 13, y - 15, C.wood[4], 6).rect(x + 10, y - 19, 8, 3, C.wood[1]).line(x + 5, y - 3, x + 9, y - 8, C.wood[4], 1);
    portrait(c, 74, 40, looks.priest, { blink: frame === 2, hand: [16, -18], hold: blow });
    portrait(c, 122, 37, { ...looks.priest, beard: C.gray }, { blink: frame === 0, hand: [16, -18], hold: blow });
  }),
);
