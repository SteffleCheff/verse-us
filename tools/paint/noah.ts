import { animals, beast } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, sky, tree } from './scenery.ts';

const ART = 'src/missions/noah/art';
const grass = ['#5E7A2E', '#849A3C', '#A9B84C', '#C6CE66', '#E0E08E'];

/** Long planks with joints, light on the upper edge. */
function planks(c: Canvas, x: number, y: number, w: number, h: number, seed: number) {
  const random = randomFrom(seed);
  for (let j = 0; j < h; j += 6) {
    const tone = 2 + Math.floor(random() * 2);
    c.rect(x, y + j, w, 6, C.wood[tone]).rect(x, y + j, w, 1, C.wood[tone + 1]).rect(x, y + j + 5, w, 1, C.wood[1]);
    for (let i = random() * 40; i < w; i += 28 + random() * 30) c.rect(x + i, y + j, 1, 6, C.wood[1]).px(x + i - 2, y + j + 2, C.wood[0]).px(x + i + 2, y + j + 2, C.wood[0]);
    for (let i = 0; i < w / 14; i++) c.rect(x + random() * (w - 8), y + j + 2 + random() * 2, 4 + random() * 6, 1, C.wood[tone - 1]);
  }
}

/** The ark: a long chest with straight sides and a flat bottom. */
function ark(c: Canvas, x: number, y: number, w: number, h: number, doorX: number, doorW: number, doorH: number) {
  planks(c, x, y, w, h, 5);
  c.rect(x - 4, y - 6, w + 8, 7, C.wood[1]).rect(x - 4, y - 6, w + 8, 2, C.wood[4]);
  for (let i = x + 16; i < x + w; i += 44) c.rect(i, y, 4, h, C.wood[1]).rect(i, y, 1, h, C.wood[3]);
  c.rect(x, y + 8, w, 1, C.wood[0]);
  c.rect(doorX - 3, y + h - doorH - 3, doorW + 6, doorH + 3, C.wood[0]).rect(doorX, y + h - doorH, doorW, doorH, '#1C0E08');
  c.rect(doorX + 4, y + h - doorH + 6, doorW - 8, doorH - 6, '#3A1E0E').rect(doorX + 10, y + h - doorH + 16, doorW - 20, doorH - 16, '#6B3A14');
}

{
  const c = new Canvas(480, 270);
  sky(c, 100, C.sky, 9);
  cloud(c, 24, 26, 50);
  cloud(c, 96, 46, 34);
  cloud(c, 420, 20, 44);
  hills(c, 98, 34, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 31, 120);
  hills(c, 110, 20, ['#7C9440', '#9CB04E', '#BAC86A'], 12, 130);
  ground(c, 108, 270, grass, 6, 0.05);
  for (let i = 0; i < 5; i++) tree(c, 14 + i * 34, 118, 22 + (i % 3) * 6, i + 2);
  // Many feet have worn a path to the ramp.
  const random = randomFrom(21);
  for (let i = 0; i < 1500; i++) {
    const t = random();
    const [x, y] = [322 - t * 200 + (random() - 0.5) * (40 + t * 50), 188 + Math.sin(t * 2.6) * 22 + (random() - 0.5) * 26];
    c.rect(x, y, 3 + random() * 6, 1, ['#C9A968', '#D8BC7C', '#B8954F'][i % 3]);
  }
  ark(c, 196, 46, 284, 98, 300, 46, 62);
  // The ramp, wide enough for a pair.
  c.poly([[300, 144], [346, 144], [366, 186], [280, 186]], C.wood[3]);
  for (let i = 0; i < 7; i++) c.rect(299 - i * 2.9, 146 + i * 6, 48 + i * 5.8, 1, C.wood[1]).rect(299 - i * 2.9, 147 + i * 6, 48 + i * 5.8, 1, C.wood[4]);
  c.line(300, 144, 280, 186, C.wood[0]).line(346, 144, 366, 186, C.wood[0]);
  // Left-over beams, hay and food for the way.
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) c.ellipse(154 + i * 10 + j * 5, 121 - j * 8, 5, 4, C.wood[0]).ellipse(154 + i * 10 + j * 5, 121 - j * 8, 4, 3, C.wood[4]).rect(153 + i * 10 + j * 5, 120 - j * 8, 2, 2, C.wood[2]);
  for (const [x, y] of [[374, 148], [396, 148], [385, 138]]) {
    c.rect(x, y - 11, 22, 12, C.line).rect(x + 1, y - 10, 20, 10, C.barley[2]).rect(x + 1, y - 10, 20, 2, C.barley[4]).rect(x + 6, y - 10, 1, 10, C.wood[2]).rect(x + 15, y - 10, 1, 10, C.wood[2]);
    for (let i = 0; i < 8; i++) c.rect(x + 2 + random() * 16, y - 8 + random() * 7, 3, 1, C.barley[i % 2 ? 1 : 3]);
  }
  for (const [x, y] of [[214, 152], [230, 154], [246, 152]]) c.ellipse(x, y - 7, 7, 8, C.line).ellipse(x, y - 7, 6, 7, C.wood[3]).rect(x - 4, y - 11, 2, 5, C.wood[4]).rect(x - 3, y - 17, 7, 4, C.line).rect(x - 2, y - 16, 5, 2, C.wood[4]);
  for (const [mx, my] of [[60, 196], [30, 236], [150, 250], [250, 246], [400, 204], [430, 244], [350, 250], [110, 158]] as const) {
    for (let i = 0; i < 12; i++) {
      const [x, y] = [mx + (random() - 0.5) * 32, my + (random() - 0.5) * 12];
      c.rect(x, y - 4, 1, 5, grass[0]).rect(x + 1, y - 3, 1, 4, grass[4]);
      if (i % 4 === 0) c.rect(x - 1, y - 6, 3, 3, ['#FFFFFF', '#F6CF55', '#E8705A'][(i / 4 + mx) % 3 | 0]);
    }
  }
  for (const [x, y, s] of [[14, 262, 30], [466, 262, 34], [452, 158, 22]]) bush(c, x, y, s, x);
  c.save(`${ART}/ark.png`);
}
{
  // Rain clouds, which gather while the days pass.
  const c = new Canvas(150, 44);
  for (const [x, y, w] of [[2, 16, 70], [50, 6, 84], [24, 26, 100]]) cloud(c, x, y, w, '#6C7894', '#4C5876');
  c.save(`${ART}/rain-cloud.png`);
}
{
  // The closed door.
  const c = new Canvas(46, 62);
  planks(c, 0, 0, 46, 62, 9);
  c.rect(0, 0, 2, 62, C.wood[1]).rect(44, 0, 2, 62, C.wood[1]).rect(4, 14, 38, 4, C.wood[1]).rect(4, 44, 38, 4, C.wood[1]);
  c.save(`${ART}/door.png`);
}
{
  const c = new Canvas(12, 10);
  c.line(2, 9, 3, 4, C.green[2]).line(6, 9, 6, 2, C.green[3]).line(9, 9, 10, 4, C.green[2]).rect(5, 1, 3, 2, '#F6CF55');
  c.save(`${ART}/snack.png`);
}
// Females look a little different: no mane, or a lighter coat.
const lighter = (name: 'sheep' | 'cow' | 'elephant' | 'bear' | 'gazelle' | 'rabbit' | 'donkey') => {
  const base = animals[name];
  return [0, 1, 2, 3, 4, 5].map((frame) => {
    const c = beast(base, frame);
    c.pixels.forEach((color, i) => {
      if (color && color !== C.line) c.pixels[i] = new Canvas(1, 1, color).tint('#FFF2DC', 0.22).get(0, 0);
    });
    return c;
  });
};
for (const name of ['sheep', 'cow', 'elephant', 'bear', 'gazelle', 'donkey', 'rabbit'] as const) saveSheet(ART, `${name}-female`, lighter(name));

saveCard(
  'noah',
  cardFramesOf((c, frame) => {
    sky(c, 40, C.sky, 6);
    cloud(c, 4 + frame, 12, 30);
    ground(c, 40, 74, grass, 5, 0.07);
    ark(c, 40, 6, 116, 48, 70, 26, 34);
    c.poly([[70, 54], [96, 54], [112, 74], [58, 74]], C.wood[3]);
    for (let i = 0; i < 5; i++) c.rect(69 - i * 2.4, 56 + i * 4, 28 + i * 5.6, 1, C.wood[1]).rect(69 - i * 2.4, 57 + i * 4, 28 + i * 5.6, 1, C.wood[4]);
    c.draw(beast(animals.elephant, 2 + frame), 100, 36, true);
    c.draw(beast(animals.lioness, 2 + ((frame + 1) % 4)), 70, 49, true);
    c.draw(beast(animals.sheep, 2 + frame), 60, 34);
    portrait(c, 28, 34, { ...looks.noah, scarf: C.brown }, { blink: frame === 1, hand: [2, 18], otherHand: frame % 2 ? [20, 0] : [20, 2] });
  }),
);
