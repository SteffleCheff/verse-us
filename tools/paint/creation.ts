import { animals, beast, bird, fish } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames } from './people.ts';
import { cardFramesOf } from './portrait.ts';
import { bush, cloud, ground, hills, sky, stones, tree, water } from './scenery.ts';

const ART = 'src/missions/creation/art';
const SEA = 104;
const grass = ['#3F7A2E', '#5C9A38', '#7DB848', '#9ACB5E', '#BFE08A'];
const dusk = ['#26377E', '#4A5CA8', '#8F7FC0', '#E3A9A0'];
const full = () => new Canvas(480, 270);

function flowers(c: Canvas, y0: number, y1: number, count: number, seed: number) {
  const random = randomFrom(seed);
  for (let i = 0; i < count; i++) {
    const [x, y] = [random() * c.w, y0 + random() * (y1 - y0)];
    c.rect(x, y + 2, 1, 2, C.green[1]).rect(x - 1, y, 3, 2, ['#FFFFFF', '#F6CF55', '#E8705A', '#A07BC4'][i % 4]);
  }
}

function moon(c: Canvas, x: number, y: number, r: number) {
  c.ellipse(x, y, r, r, '#FFF6D0').on(['#FFF6D0'], (p) => p.rect(x - r * 0.5, y - r * 0.4, 3, 2, '#D9CFA8').rect(x + r * 0.1, y + r * 0.3, 4, 2, '#D9CFA8').rect(x + r * 0.3, y - r * 0.5, 2, 2, '#D9CFA8'));
}

/** Day on the left, evening on the right, joined by broken bars. */
function dayAndEvening(c: Canvas, height: number, from: number) {
  const late = new Canvas(c.w, height);
  sky(late, height, dusk, 5);
  sky(c, height, C.sky, 3);
  const random = randomFrom(8);
  for (let y = 0; y < height; y++) {
    const edge = from + Math.floor(random() * 46);
    for (let x = edge; x < c.w; x++) c.px(x, y, late.get(x, y));
  }
  for (let i = 0; i < c.w * height * 0.0016; i++) c.rect(from + 56 + random() * (c.w - from - 60), random() * height * 0.62, 1 + (i % 3 === 0 ? 1 : 0), 1 + (i % 3 === 0 ? 1 : 0), '#FFF6D0');
}

function brightSun(c: Canvas, x: number, y: number, r: number) {
  c.ellipse(x, y, r + 5, r + 5, '#57B9F2').ellipse(x, y, r + 2, r + 2, '#FAE8A0').ellipse(x, y, r, r, '#FFFFFF');
}

{
  const c = full();
  sky(c, SEA, ['#04060F', '#070B1C', '#0A1030'], 2);
  water(c, SEA, 270, 4, ['#050818', '#0A1030', '#111A44', '#1B2860']);
  c.save(`${ART}/day-0.png`);
}
{
  const c = full();
  sky(c, SEA, ['#A9BCD0', '#C3D0DC', '#DDE3E6', '#F3EFE0'], 2);
  water(c, SEA, 270, 4, ['#4F86B4', '#6FA3CB', '#93BFDC', '#CFE4EE']);
  c.save(`${ART}/day-1.png`);
}
{
  const c = new Canvas(480, SEA);
  sky(c, SEA, ['#5F9FD4', '#83B8E0', '#A9CFEA', '#D5E6F0'], 7);
  c.save(`${ART}/day-2.png`);
}
{
  const c = new Canvas(120, 34);
  cloud(c, 8, 18, 96);
  c.save(`${ART}/cloud.png`);
}
{
  const c = full();
  const back = full();
  hills(back, 104, 40, ['#5E7FA0', '#7C9CB4', '#A3BDCB'], 11, 122);
  hills(back, 112, 26, ['#4F8A3A', '#6BA548', '#93C662'], 23, 134);
  // The hills end on the left; the sea stays open on the right.
  for (let x = 0; x < 480; x++) {
    const sink = (Math.max(0, x - 180) / 14) ** 2;
    for (let y = 0; y < 134; y++) c.px(x, y + sink, y + sink > 148 ? null : back.get(x, y));
  }
  const meadow = full();
  ground(meadow, 112, 270, grass, 12, 0.05);
  const shore = (x: number) => 120 + 46 / (1 + Math.exp(-(x - 200) / 26)) + Math.sin(x / 17) * 2;
  for (let x = 0; x < 480; x++) {
    const top = Math.round(shore(x));
    for (let y = top; y < 270; y++) c.px(x, y, y < top + 4 && x > 150 ? C.stone[4] : y < top + 5 && x > 150 ? C.stone[3] : meadow.get(x, y));
  }
  for (const [x, y, s] of [[18, 136, 34], [58, 130, 28], [98, 140, 38], [142, 134, 28], [30, 168, 50], [452, 184, 40]]) {
    tree(c, x, y, s, x);
    const random = randomFrom(x);
    for (let i = 0; i < 7; i++) c.rect(x + (random() - 0.5) * s * 0.7, y - s * (0.55 + random() * 0.3), 2, 2, x % 4 ? '#E8705A' : '#F6CF55');
  }
  for (const [x, y, s] of [[88, 162, 18], [196, 168, 16], [330, 180, 18], [404, 178, 20]]) bush(c, x, y, s, x);
  flowers(c, 176, 268, 90, 4);
  c.save(`${ART}/day-3.png`);
}
{
  const c = new Canvas(480, SEA);
  dayAndEvening(c, SEA, 270);
  brightSun(c, 84, 34, 11);
  moon(c, 424, 30, 9);
  c.save(`${ART}/day-4.png`);
}
{
  // Man and woman, small and far away: only head and shoulders behind the bushes.
  const c = new Canvas(44, 26);
  c.rect(15, 6, 4, 4, C.skin[2]).rect(14, 4, 6, 3, C.wood[1]).rect(14, 10, 6, 8, C.skin[2]).rect(14, 10, 1, 8, C.skin[1]);
  c.rect(24, 8, 4, 4, C.skin[2]).rect(23, 6, 6, 3, C.wood[0]).rect(23, 7, 1, 9, C.wood[0]).rect(28, 7, 1, 9, C.wood[0]).rect(24, 12, 4, 6, C.skin[2]);
  bush(c, 12, 26, 20, 3);
  bush(c, 31, 26, 20, 8);
  c.save(`${ART}/couple.png`);
}
{
  const c = new Canvas(480, 44);
  stones(c, 0, 8, 480, 36, 34, 12, 6, C.gray.concat('#ECECF0'));
  c.rect(0, 4, 480, 6, C.gray[3]).rect(0, 4, 480, 1, '#FFFFFF').rect(0, 10, 480, 1, C.gray[0]);
  const random = randomFrom(3);
  for (let i = 0; i < 60; i++) c.rect(random() * 480, 5 + random() * 3, 3 + random() * 6, 1, C.gray[2]);
  c.save(`${ART}/ledge.png`);
}
{
  // Where the pieces are put: a low stone stand with a bowl of light.
  const c = new Canvas(34, 20);
  c.rect(4, 4, 26, 4, C.gray[3]).rect(8, 8, 18, 8, C.gray[2]).rect(20, 8, 6, 8, C.gray[1]).rect(4, 16, 26, 4, C.gray[2]).rect(9, 2, 16, 3, '#FFF0A0').outline();
  c.save(`${ART}/stand.png`);
}

// The floating pieces: round windows that show a bit of the picture.
const inside: ((c: Canvas) => void)[] = [
  (c) => c.rect(0, 0, 15, 30, C.night[0]).rect(15, 0, 15, 30, '#FFF6D0').rect(13, 0, 2, 30, '#8F86A0').rect(4, 8, 2, 2, C.night[3]).rect(8, 19, 2, 2, C.night[3]).rect(20, 9, 6, 6, '#FFFFFF').rect(18, 18, 8, 2, '#FFFFFF'),
  (c) => {
    c.rect(0, 0, 30, 30, C.sky[2]);
    cloud(c, 6, 14, 18);
    c.rect(0, 23, 30, 7, C.sky[0]).rect(4, 25, 8, 1, C.sky[2]).rect(17, 26, 7, 1, C.sky[2]);
  },
  (c) => {
    c.rect(0, 0, 30, 30, '#CFE4EE').rect(0, 21, 30, 9, grass[2]);
    tree(c, 15, 24, 19, 4);
    c.rect(7, 23, 2, 2, '#E8705A').rect(23, 24, 2, 2, '#F6CF55');
  },
  (c) => {
    c.rect(0, 0, 15, 30, C.sky[2]).rect(15, 0, 15, 30, C.night[1]);
    c.ellipse(9, 13, 4, 4, '#F6CF55').ellipse(9, 13, 2, 2, '#FFFFFF').ellipse(21, 11, 3, 3, '#FFF6D0').rect(18, 20, 2, 2, '#FFFFFF').rect(24, 18, 2, 2, '#FFFFFF').rect(21, 24, 1, 1, '#FFFFFF');
  },
  (c) => {
    c.rect(0, 0, 30, 16, C.sky[2]).rect(0, 16, 30, 14, C.sky[0]);
    const [b, f] = [bird(1), fish(0)];
    c.draw(b, 15 - b.w / 2, 9 - b.h / 2).draw(f, 15 - f.w / 2, 21 - f.h / 2);
  },
  (c) => {
    c.rect(0, 0, 30, 30, C.sky[3]).rect(0, 19, 30, 11, grass[2]);
    const s = beast(animals.sheep, 0);
    c.draw(s, 15 - s.w / 2, 26 - s.h);
  },
];
saveSheet(
  ART,
  'pieces',
  inside.map((paint) => {
    const picture = new Canvas(30, 30);
    paint(picture);
    const c = new Canvas(34, 34);
    c.ellipse(16.5, 16.5, 15, 15, '#FFF0A0');
    const hole = new Canvas(34, 34).ellipse(16.5, 16.5, 13, 13, '#FFFFFF');
    hole.on(['#FFFFFF'], (p) => p.draw(picture, 2, 2));
    return c.draw(hole, 0, 0).outline();
  }),
);
// The child with the small lamp.
saveSheet(ART, 'child', personFrames({ ...looks.child, item: (c, x, y) => c.rect(x - 1, y - 1, 5, 3, C.wood[3]).rect(x + 3, y - 3, 2, 2, '#FCDA4F').px(x + 3, y - 4, '#FFFFFF') }));

/** A whale, seen from the side. */
function whale(lift: number) {
  const c = new Canvas(40, 24);
  c.ellipse(17, 14, 14, 7, '#2C4F86').rect(28, 10, 5, 5, '#2C4F86').poly([[31, 12], [39, 4], [39, 12]], '#2C4F86').on(['#2C4F86'], (p) => p.rect(2, 16, 22, 6, '#A9CFEA').rect(8, 8, 14, 2, '#4C7FBC'));
  c.rect(8, 12, 2, 2, '#FFFFFF').outline();
  if (lift) c.rect(12, 1, 1, 5, '#D5EEFA').rect(9, 0, 2, 3, '#D5EEFA').rect(14, 0, 2, 3, '#D5EEFA');
  return c;
}
saveSheet(ART, 'whale', [whale(0), whale(1)]);

saveCard(
  'creation',
  cardFramesOf((c, frame) => {
    dayAndEvening(c, 34, 88);
    brightSun(c, 20, 13, 6);
    moon(c, 138, 11, 5);
    cloud(c, 44 + frame, 9, 24);
    const sea = new Canvas(156, 74);
    water(sea, 32, 60, 5, C.sky, frame * 3);
    c.draw(sea, 0, 0);
    const land = new Canvas(156, 74);
    ground(land, 30, 74, grass, 9, 0.08);
    for (let x = 0; x < 156; x++) {
      const top = Math.round(31 + 19 / (1 + Math.exp(-(x - 62) / 8)) + Math.sin(x / 9));
      for (let y = top; y < 74; y++) c.px(x, y, y < top + 2 && x > 44 ? C.stone[4] : land.get(x, y));
    }
    tree(c, 12, 46, 28, 3);
    tree(c, 34, 42, 20, 6);
    for (const [x, y] of [[8, 30], [15, 27], [19, 33], [32, 28], [38, 30]]) c.rect(x, y, 2, 2, '#E8705A');
    flowers(c, 56, 72, 26, 6);
    c.draw(whale(frame % 2), 92, 26 - (frame === 1 ? 1 : 0));
    c.draw(bird(frame % 3), 60, 12 + (frame % 2)).draw(bird((frame + 1) % 3), 80, 6);
    c.draw(fish(0), 78, [40, 35, 33, 38][frame]);
    const put = (name: keyof typeof animals, x: number, bottom: number, flip = false, move = 0) => c.draw(beast(animals[name], move), x, bottom - animals[name].h, flip);
    put('elephant', 30, 66, false, frame === 2 ? 1 : 0);
    put('gazelle', 102, 68, true, frame === 1 ? 1 : 0);
    put('rabbit', 130, 71, true, frame === 3 ? 1 : 0);
    put('rabbit', 20, 71, false, frame === 0 ? 1 : 0);
  }),
);
