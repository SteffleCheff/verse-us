import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, person, personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, ground, hills, jarOf, palm, sky, stones } from './scenery.ts';

const ART = 'src/missions/who-am-i/art';
const dusk = ['#141F55', '#26377E', '#4A5CA8', '#8F7FC0', '#E3A9A0'];
const evening = ['#4A3A5A', '#7A5F78', '#A98784', '#CDA78E', '#E6C8A4'];
const path = ['#5A4660', '#735A6C', '#8E7078', '#A88880', '#C2A088'];
const DARK = '#3A1A10';
const LIGHT = '#FFD977';

/** The front of a house with a window above and a doorway below. */
function front(c: Canvas, x: number, y: number, w: number, h: number, seed: number) {
  stones(c, x, y - h, w, h, 18, 9, seed, evening);
  c.rect(x + w - 8, y - h, 8, h, '#5E4868');
  stones(c, x + w - 8, y - h, 8, h, 8, 9, seed + 3, [evening[0], evening[0], evening[1], evening[1], evening[2]]);
  c.rect(x - 3, y - h - 5, w + 6, 6, evening[4]).rect(x - 3, y - h + 1, w + 6, 1, evening[0]).rect(x - 3, y - h - 5, w + 6, 1, '#F8E4C0');
  c.line(x - 1, y - h, x - 1, y, C.line).line(x + w, y - h, x + w, y, C.line);
}

{
  const c = new Canvas(480, 270);
  sky(c, 130, dusk, 6);
  const random = randomFrom(3);
  for (let i = 0; i < 70; i++) c.rect(random() * 480, random() * 80, 1 + (i % 4 === 0 ? 1 : 0), 1 + (i % 4 === 0 ? 1 : 0), '#FFF6D0');
  c.ellipse(432, 26, 9, 9, '#FFF6D0').ellipse(436, 23, 8, 8, dusk[0]);
  hills(c, 122, 30, ['#4A4478', '#5E5690', '#7A6EA6'], 9, 200);
  palm(c, 100, 150, 74, 2);
  palm(c, 386, 150, 66, 5);
  for (let i = 0; i < 5; i++) {
    const [x, h] = [12 + i * 92.5, 92 + ((i * 7) % 3) * 8];
    front(c, x, 196, 84, h, i + 2);
    // The window with warm light, and the doorway.
    c.rect(x + 8, 126, 36, 36, C.wood[0]).rect(x + 10, 128, 32, 32, LIGHT).rect(x + 10, 128, 32, 3, '#F6A53A').rect(x + 7, 162, 38, 3, evening[4]);
    c.rect(x + 50, 152, 26, 44, C.wood[0]).rect(x + 52, 154, 22, 42, '#F6B84A').rect(x + 52, 154, 22, 4, '#D28216');
  }
  ground(c, 196, 270, path, 5, 0.06);
  c.rect(0, 196, 480, 2, path[0]);
  // Light that falls out of the windows onto the street.
  for (let i = 0; i < 5; i++) for (let y = 0; y < 16; y++) if (y % 3 !== 2) c.on(path, (p) => p.rect(20 + i * 92.5 - y * 0.6, 199 + y, 36 + y * 1.2, 1, '#D9AE86'));
  for (const x of [4, 96, 476]) bush(c, x, 204, 16, x, ['#16283A', '#1E3A48', '#2C5458', '#3F6E66', '#5C8C78']);
  // Every house has something of its own beside the door.
  for (const [x, color] of [[14, '#A8604A'], [23, '#7E4640'], [292, '#A8604A'], [388, '#7E4640']] as const) jarOf(c, x, 197, color);
  for (const x of [114, 206, 300]) {
    c.rect(x - 5, 191, 10, 7, '#7E4640').rect(x - 6, 190, 12, 2, '#A8604A');
    for (let i = -4; i <= 4; i++) c.line(x, 190, x + i * 1.6, 180 + Math.abs(i), i % 2 ? '#3F6E66' : '#5C8C78');
    c.rect(x - 4, 182, 2, 2, '#E88AB4').rect(x + 3, 183, 2, 2, '#F6CF55').rect(x, 179, 2, 2, '#E88AB4');
  }
  c.save(`${ART}/street.png`);
}
/** A cat: four steps, then sitting. */
saveSheet(ART, 'cat', [0, 1, 2, 3, 4, 5].map((i) => {
  const c = new Canvas(26, 20);
  const [fur, dark, light] = ['#D08A48', '#A8622E', '#F0C088'];
  if (i < 4) {
    const s = [2, 0, -2, 0][i];
    for (const [x, d] of [[7, s], [10, -s], [16, -s], [18, s]]) c.line(x, 13, x + d, 18, d === s ? fur : dark, 2);
    c.ellipse(13, 11, 7, 3, fur).rect(10, 9, 2, 3, dark).rect(14, 9, 2, 3, dark).line(6, 10, 2, 4 + (i % 2), fur, 2);
    c.ellipse(20, 8, 3, 3, fur).poly([[18, 6], [18, 2], [20, 5]], fur).poly([[21, 5], [23, 2], [23, 6]], fur).px(21, 8, '#1C121C').rect(22, 9, 2, 1, light);
  } else {
    c.ellipse(12, 14, 5, 5, fur).rect(14, 11, 3, 8, light).line(8, 18, i === 4 ? 3 : 2, i === 4 ? 17 : 14, fur, 2).rect(9, 11, 2, 3, dark);
    c.ellipse(15, 7, 3, 3, fur).poly([[13, 5], [13, 1], [15, 4]], fur).poly([[16, 4], [18, 1], [18, 5]], fur).px(16, 7, '#1C121C').rect(17, 8, 2, 1, light);
  }
  return c.outline();
}));
{
  const c = new Canvas(22, 42);
  c.rect(0, 0, 22, 42, C.wood[2]);
  for (const x of [0, 7, 14]) c.rect(x, 0, 1, 42, C.wood[1]).rect(x + 1, 0, 1, 42, C.wood[3]);
  c.rect(0, 7, 22, 3, C.wood[1]).rect(0, 30, 22, 3, C.wood[1]).ellipse(17, 21, 1.6, 1.6, C.gold[2]).save(`${ART}/door.png`);
}

/** What each person holds: only for the dark shapes in the windows. */
const held: [string, Look, (c: Canvas, x: number, y: number) => void, [number, number]][] = [
  ['noah', looks.noah, (c, x, y) => c.line(x - 1, y + 4, x + 3, y - 5, DARK, 2).line(x, y - 7, x + 6, y - 4, DARK, 3), [9, 0]],
  ['joshua', looks.joshua, (c, x, y) => c.line(x - 1, y, x + 4, y - 2, DARK, 2).line(x + 4, y - 2, x + 7, y - 8, DARK, 3), [8, -5]],
  ['gideon', looks.gideon, (c, x, y) => jarOf(c, x + 2, y + 3, DARK), [8, 3]],
  ['ruth', looks.ruth, (c, x, y) => { for (let i = -2; i <= 2; i++) c.line(x, y + 4, x + 1 + i * 2, y - 8, DARK).rect(x + i * 2, y - 11, 2, 4, DARK); }, [8, 5]],
  ['boaz', looks.boaz, (c, x, y) => c.ellipse(x + 2, y - 1, 5, 3, DARK).rect(x - 3, y - 5, 11, 4, null), [8, 2]],
  ['david', { ...looks.david, short: false }, (c, x, y) => c.line(x + 1, y - 14, x + 1, y + 14, DARK, 2).line(x + 1, y - 14, x + 5, y - 15, DARK, 2).line(x + 5, y - 15, x + 6, y - 12, DARK, 2), [9, 2]],
  ['elijah', looks.elijah, () => {}, [8, -11]],
  ['nehemiah', looks.nehemiah, (c, x, y) => c.rect(x - 1, y - 6, 9, 8, DARK), [8, 3]],
  ['paul', looks.paul, (c, x, y) => c.rect(x - 1, y - 4, 7, 9, DARK).ellipse(x + 2, y - 5, 4, 1.4, DARK).ellipse(x + 2, y + 5, 4, 1.4, DARK), [8, 2]],
];
/** A dark shape without the outline, so that arm and thing stay clear of the body. */
function shadow([, look, item, hand]: (typeof held)[number]) {
  const whole = person(look, { bob: 0, front: [2, 0], back: [-3, 0], hand, bend: 0 });
  const c = new Canvas(32, 30);
  const edge = (x: number, y: number) => !whole.get(x - 1, y) || !whole.get(x + 1, y) || !whole.get(x, y - 1) || !whole.get(x, y + 1);
  for (let y = 0; y < 27; y++) for (let x = 0; x < 24; x++) if (whole.get(x, y) && !edge(x, y)) c.px(x + 1, y + 3, DARK);
  c.line(12, 18, 13 + hand[0], 18 + hand[1], DARK, 3);
  item(c, 13 + hand[0], 18 + hand[1]);
  return c;
}
saveSheet(ART, 'shadows', held.map(shadow));

/** Small pictures for the third clue. */
const pictures: ((c: Canvas) => void)[] = [
  (c) => c.rect(3, 12, 26, 11, C.wood[3]).rect(3, 12, 26, 2, C.wood[4]).rect(3, 18, 26, 1, C.wood[1]).rect(14, 16, 5, 7, C.wood[0]).rect(1, 9, 30, 4, C.wood[2]),
  (c) => { stones(c, 3, 10, 11, 16, 7, 4, 2); stones(c, 18, 17, 11, 9, 7, 4, 4); c.rect(12, 23, 5, 3, C.stone[3]).rect(16, 14, 3, 3, C.stone[2]).rect(14, 20, 3, 2, C.stone[4]); },
  (c) => { for (let i = 0; i < 9; i++) c.ellipse(7 + (i % 5) * 4.6, 10 + Math.floor(i / 5) * 8, 2, 2, C.skin[2]).rect(5 + (i % 5) * 4.6, 12 + Math.floor(i / 5) * 8, 5, 5, [C.blue[2], C.red[2], C.green[2]][i % 3]); },
  (c) => { for (let i = -3; i <= 3; i++) c.line(16, 26, 16 + i * 3, 9, C.barley[2]).rect(15 + i * 3, 4, 3, 6, C.barley[i % 2 ? 3 : 4]); c.rect(12, 19, 8, 3, C.barley[1]); },
  (c) => { c.rect(2, 22, 28, 5, C.barley[1]); for (const x of [6, 13, 20, 26]) c.line(x - 3, 23, x + 3, 18, C.barley[2]).rect(x + 2, 15, 3, 4, C.barley[4]); },
  (c) => c.ellipse(15, 16, 9, 6, C.linen[2]).ellipse(12, 13, 5, 3, C.linen[3]).ellipse(24, 13, 4, 3, '#7E6C69').rect(9, 21, 2, 5, '#5A3318').rect(19, 21, 2, 5, '#5A3318').rect(25, 12, 1, 1, '#FFFFFF'),
  (c) => { for (let i = 0; i < 9; i++) c.line(4 + i * 3.4, 6 + (i % 3) * 3, 2 + i * 3.4, 12 + (i % 3) * 3, C.sky[2]); c.ellipse(11, 21, 5, 5, C.wood[2]).ellipse(11, 21, 2, 2, C.wood[4]).rect(13, 15, 14, 5, C.red[2]).line(26, 18, 31, 16, C.wood[3], 2); },
  (c) => { stones(c, 2, 8, 28, 18, 9, 6, 3); c.rect(2, 7, 28, 2, C.stone[4]); },
  (c) => { c.ellipse(16, 24, 14, 4, C.sky[1]).poly([[6, 22], [11, 15], [22, 15], [27, 22]], C.stone[3]).rect(11, 14, 11, 2, C.green[3]); palm(c, 16, 15, 11); },
];
saveSheet(ART, 'pictures', pictures.map((paint) => {
  const c = new Canvas(34, 34);
  const inner = new Canvas(32, 32);
  paint(inner);
  return c.draw(inner.outline(), 1, 1);
}));
saveSheet(ART, 'child', personFrames({ ...looks.child, item: (c, x, y) => c.rect(x - 1, y - 1, 5, 3, C.wood[3]).rect(x + 3, y - 3, 2, 2, '#FCDA4F').px(x + 3, y - 4, '#FFFFFF') }));

saveCard(
  'who-am-i',
  cardFramesOf((c, frame) => {
    sky(c, 40, dusk, 6);
    for (const [x, y, k] of [[8, 6, 0], [40, 4, 1], [74, 9, 2], [112, 4, 3], [146, 8, 0], [92, 3, 1]]) if (k !== frame) c.rect(x, y, 2, 2, '#FFF6D0');
    c.rect(0, 40, 156, 20, '#5E5690');
    [3, 5, 2, 0].forEach((who, i) => {
      const x = 45 + i * 28;
      front(c, x, 62, 25, 50 + (i % 2) * 4, i + 4);
      c.rect(x + 1, 17, 23, 24, C.wood[0]).rect(x + 2, 18, 21, 22, LIGHT).rect(x, 41, 25, 2, evening[4]);
      const shape = shadow(held[who]);
      const sway = (frame + i) % 4 === 0 ? 1 : 0;
      for (let y = 0; y < 22; y++) for (let k = 0; k < 21; k++) if (shape.get(k + 9, y + 2 - sway)) c.px(x + 2 + k, 18 + y, DARK);
      c.rect(x + 7, 47, 11, 15, C.wood[0]).rect(x + 8, 48, 9, 14, '#F6B84A');
    });
    ground(c, 60, 74, path, 5, 0.08);
    portrait(c, 28, 42, looks.child, {
      blink: frame === 2,
      hand: [22, 8],
      hold: (p, x, y) => p.ellipse(x + 3, y - 2, 7, 3, C.wood[2]).ellipse(x + 2, y - 3, 5, 1.5, C.wood[4]).ellipse(x + 9, y - 6 - (frame % 2), 2, 3, '#F6A53A').rect(x + 9, y - 7 - (frame % 2), 1, 3, '#FFFFFF'),
    });
  }),
);
