import { animals, beast, fish } from './animals.ts';
import { C, Canvas, randomFrom, saveCard } from './canvas.ts';
import { looks, person, personFrames, type Look } from './people.ts';

/**
 * The covers of the carousel, like the picture on the box of a game: one strong picture for each story,
 * with colours of its own and one or two small movements.
 * The people of the games are the standard: flat shapes, few colours, two dots for the eyes, no fine shading.
 * They are painted on a grid of half the size, so that everything in them is twice as large as in the games.
 */
const [W, H] = [117, 56];
const FRAMES = 8;

const cover = (mission: string, paint: (c: Canvas, frame: number) => void) =>
  saveCard(
    mission,
    Array.from({ length: FRAMES }, (_, frame) => {
      const small = new Canvas(W, H);
      paint(small, frame);
      const large = new Canvas(W * 2, 111);
      small.pixels.forEach((color, i) => large.rect((i % W) * 2, Math.floor(i / W) * 2, 2, 2, color));
      return large;
    }),
  );

/** Something with a dark outline of its own. */
const shape = (paint: (c: Canvas) => void) => {
  const c = new Canvas(W, H);
  paint(c);
  return c.outline();
};
const bands = (c: Canvas, y: number, high: number, colors: string[]) => colors.forEach((color, i) => c.rect(0, y + i * high, W, H, color));

const stand = { bob: 0, front: [2, 0] as [number, number], back: [-3, 0] as [number, number], hand: [2, 8] as [number, number], bend: 0 };
const people = (look: Look) => personFrames(look);
const wave = [0, 1, 2, 3, 3, 2, 1, 0];

// Moses sleeps in the basket and wakes up. His sister stands on the bank, some way off (Exodus 2:4).
cover('moses', (c, f) => {
  bands(c, 0, 9, ['#F9C784', '#FCE2A6']);
  c.ellipse(70, 18, 7, 7, '#FFFBE8');
  bands(c, 18, 13, ['#58B0B0', '#34929C', '#237886']);
  for (const [x, y, w] of [[34, 22, 9], [62, 26, 12], [4, 35, 8], [80, 40, 10], [26, 52, 12], [70, 50, 8]]) c.rect(x + [0, 1, 2, 3, 3, 2, 1, 0][f], y, w, 1, '#9BDACB');
  c.poly([[78, 29], [88, 24], [W, 22], [W, 35], [92, 34]], '#C98F52').poly([[82, 27], [88, 24], [W, 22], [W, 25], [90, 27]], '#EBC07E');
  c.draw(personFrames(looks.sister)[f === 4 ? 1 : 0], 88, 0, true);
  const y = 34 + [0, 0, 0, 1, 1, 1, 1, 0][f];
  c.draw(shape((b) => {
    b.poly([[20, y], [80, y], [74, y + 13], [64, y + 17], [36, y + 17], [26, y + 13]], '#9C5C2C').poly([[24, y + 10], [76, y + 10], [64, y + 17], [36, y + 17]], '#7B4420');
    for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) b.rect(26 + i * 7 + (row % 2) * 3, y + 5 + row * 4, 4, 1, '#D79A54');
    b.rect(18, y - 1, 64, 4, '#D79A54').rect(18, y + 2, 64, 1, '#7B4420');
  }), 0, 0);
  c.draw(shape((b) => {
    b.ellipse(58, y - 2, 19, 6, '#EFE8D8').rect(40, y + 1, 38, 8, null).rect(48, y - 6, 1, 7, '#C9C2B4').rect(58, y - 7, 1, 8, '#C9C2B4').rect(68, y - 6, 1, 7, '#C9C2B4');
    b.rect(30, y - 14, 14, 15, '#EFE8D8').rect(28, y - 12, 18, 11, '#EFE8D8');
  }), 0, 0);
  c.rect(31, y - 11, 12, 10, C.skin[2]).rect(39, y - 10, 4, 7, C.skin[3]).rect(34, y - 11, 5, 2, C.brown[1]);
  if (f > 3 && f < 7) c.rect(34, y - 7, 2, 3, C.line).rect(39, y - 7, 2, 3, C.line);
  else c.rect(33, y - 5, 3, 1, C.line).rect(38, y - 5, 3, 1, C.line);
  c.rect(36, y - 3, 3, 1, C.skin[0]);
  const sway = [0, 0, 1, 1, 1, 1, 0, 0][f];
  for (const [x, top, k] of [[4, 8, 0], [11, 18, 1], [17, 4, 1], [85, 36, 1], [106, 40, 0], [112, 30, 1]]) {
    const tip = x + 2 + (k ? sway : 0);
    c.line(x, H, tip, top, k ? '#3F8A3E' : '#256B34', 2);
    c.draw(shape((b) => b.rect(tip - 1, top - 6, 3, 9, '#8B4F24')), 0, 0);
    c.line(x + 1, H, x - 5, top + 20, k ? '#3F8A3E' : '#256B34', 2);
  }
});

// A big frog on the bed of the king, and eyes everywhere in the dark.
cover('frogs', (c, f) => {
  c.rect(0, 0, W, H, '#2E1D5E');
  for (const x of [3, 100]) {
    c.rect(x, 0, 13, H, '#4B3488').rect(x + 10, 0, 3, H, '#38246C');
    for (const y of [4, 24, 44]) c.rect(x, y, 13, 3, '#D9A83A');
  }
  c.rect(20, 4, 16, 18, '#1A1038').rect(22, 6, 12, 14, '#3E63B8').ellipse(29, 11, 3, 3, '#F4F2D8').ellipse(27, 10, 3, 3, '#3E63B8');
  for (const [x, y, k] of [[43, 5, 0], [92, 9, 3], [82, 3, 5], [18, 29, 2], [93, 27, 6], [6, 36, 4], [104, 36, 1]]) if (k !== f) c.rect(x, y, 3, 3, '#D8E84A').rect(x + 5, y, 3, 3, '#D8E84A').rect(x + 1, y + 1, 1, 1, C.line).rect(x + 6, y + 1, 1, 1, C.line);
  c.draw(shape((b) => b.rect(12, 47, 94, 9, '#B4305C').rect(12, 47, 94, 2, '#DB5478').rect(9, 45, 6, 11, '#D9A83A').rect(103, 45, 6, 11, '#D9A83A')), 0, 0);
  const [dark, green, light, belly] = ['#1F6B33', '#3C9E44', '#74CC55', '#EDE9A8'];
  const out = [0, 0, 1, 2, 2, 1, 0, 0][f];
  c.draw(shape((b) => {
    for (const s of [-1, 1]) b.ellipse(59 + s * 23, 41, 11, 9, s < 0 ? green : dark).rect(59 + s * 27 - 9, 48, 18, 3, green);
  }), 0, 0);
  c.draw(shape((b) => {
    b.ellipse(59, 40, 21, 12, green).rect(40, 46, 38, 5, green).ellipse(59, 42, 13 + out, 9, belly);
  }), 0, 0);
  c.draw(shape((b) => {
    for (const s of [-1, 1]) b.ellipse(59 + s * 15, 13, 8, 8, green);
    b.poly([[38, 18], [80, 18], [85, 25], [84, 32], [76, 36], [42, 36], [34, 32], [33, 25]], green);
    b.poly([[34, 31], [84, 31], [76, 36], [42, 36]], dark).rect(41, 18, 20, 2, light).rect(37, 20, 6, 3, light);
    b.rect(39, 7, 5, 2, light).rect(69, 7, 5, 2, light);
  }), 0, 0);
  for (const x of [44, 74]) {
    if (f === 6) c.rect(x - 5, 13, 11, 2, dark);
    else c.ellipse(x, 13, 5, 5, C.line).ellipse(x, 13, 4, 4, '#F6CF3E').rect(x - 2 + (f > 2 && f < 6 ? 1 : 0), 12, 4, 3, C.line);
  }
  c.rect(40, 29, 38, 1, C.line).rect(38, 27, 2, 2, C.line).rect(78, 27, 2, 2, C.line).rect(56, 23, 1, 1, dark).rect(61, 23, 1, 1, dark);
  c.draw(shape((b) => {
    for (const x of [43, 70]) b.rect(x, 39, 5, 11, green).rect(x - 3, 49, 11, 3, light);
  }), 0, 0);
});

// David stands between his sheep and the lion.
cover('david', (c, f) => {
  bands(c, 0, 9, ['#4A1E5C', '#7C2A66', '#C24A5A', '#EE8242', '#FDC255']);
  c.ellipse(86, 28, 18, 18, '#FFF0B0');
  const dark = '#2A1030';
  c.poly([[0, 48], [30, 46], [66, 47], [96, 42], [W, 42], [W, H], [0, H]], '#4A2548').rect(0, 53, W, 3, dark);
  // The lion of the game, dark in front of the sun.
  c.draw(beast(animals.lion, [0, 0, 0, 0, 1, 1, 1, 1][f]).tint(dark, 0.3), 69, 44 - animals.lion.h + 2, true);
  c.draw(beast(animals.sheep, f === 3 ? 1 : 0), 6, 33);
  c.draw(shape((b) => b.rect(53, 14, 1, 36, '#A8651F').rect(54, 13, 3, 1, '#A8651F').rect(57, 14, 1, 4, '#A8651F')), 0, 0);
  c.draw(personFrames(looks.david)[8], 30, 17);
});

// The ark is ready, the rain begins, and the last animals walk in.
cover('noah', (c, f) => {
  bands(c, 0, 12, ['#3C4668', '#566488', '#7A88A8', '#9CA8BE']);
  c.poly([[0, 46], [50, 43], [W, 45], [W, H], [0, H]], '#5E8A48').rect(0, 51, W, 5, '#4A7038');
  c.draw(shape((b) => {
    b.poly([[44, 14], [W + 2, 14], [W + 2, 48], [52, 48], [44, 40]], '#9C5C2C').rect(40, 10, 80, 5, '#C98A45');
    for (const y of [21, 28, 35, 42]) b.rect(45, y, 74, 1, '#7B4420');
    b.rect(66, 24, 18, 24, '#2A1610').rect(68, 26, 14, 22, '#F6CF6A');
  }), 0, 0);
  c.poly([[66, 47], [84, 47], [70, 54], [46, 54]], '#C98A45').line(46, 54, 66, 47, C.line).line(70, 54, 84, 47, C.line);
  c.draw(people(looks.noah)[f < 4 ? 9 : 8], 88, 17, true);
  c.draw(beast(animals.elephant, 2 + (f >> 1)), -4, 17);
  c.draw(beast(animals.rabbit, 2 + (f >> 1)), 44, 33);
  for (let i = 0; i < 26; i++) c.rect((i * 29) % W, ((i * 17 + f * 7) % H), 1, 3, '#C6D4EA');
});

// The horn sounds, and the wall of Jericho falls.
cover('jericho', (c, f) => {
  bands(c, 0, 14, ['#F08A3C', '#F6AE54', '#FCD27C']);
  c.rect(0, 45, W, 11, '#B9804A').rect(0, 45, W, 1, '#DDA66E');
  const shake = f % 2;
  c.draw(shape((b) => {
    b.rect(76 + shake, 12, 46, 34, '#C9AE8C');
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) b.rect(76 + shake + x * 9 + (y % 2) * 4, 12 + y * 7, 1, 6, '#8E7460').rect(76 + shake, 18 + y * 7, 46, 1, '#8E7460');
    for (const x of [78, 90, 102, 114]) b.rect(x + shake, 7, 7, 6, '#C9AE8C');
  }), 0, 0);
  c.line(88 + shake, 8, 93, 20, C.line, 2).line(93, 20, 87, 30, C.line, 2).line(87, 30, 94, 45, C.line, 2);
  for (const [x, y, k] of [[66, 6, 0], [72, 22, 3], [60, 16, 5]]) c.draw(shape((b) => b.rect(x - ((f + k) % 8), ((y + ((f + k) % 8) * 6) % 40), 8, 5, '#DCC4A0')), 0, 0);
  for (const [x, y] of [[62, 43], [70, 45], [56, 47]]) c.draw(shape((b) => b.rect(x, y, 8, 5, '#C9AE8C')), 0, 0);
  const blower = person(looks.priest, { ...stand, hand: [7, 0] });
  for (const x of [2, 26]) {
    c.draw(blower, x, 15);
    c.draw(shape((b) => b.line(x + 17, 28, x + 24, 25, '#F2E4C4', 2).rect(x + 23, 20, 4, 6, '#F2E4C4')), 0, 0);
    if (f % 4 < 2) c.rect(x + 28, 19, 2, 1, '#FFFFFF').rect(x + 28, 23, 3, 1, '#FFFFFF').rect(x + 27, 15, 1, 2, '#FFFFFF');
  }
});

// Gideon watches how the men drink.
cover('gideon', (c, f) => {
  bands(c, 0, 10, ['#6CC4E8', '#A4DCF0', '#D4F0F4']);
  c.poly([[0, 26], [30, 12], [58, 26], [90, 10], [W, 24], [W, 40], [0, 40]], '#8FAF6A').rect(0, 26, W, 14, '#6E9A4A').rect(0, 38, W, 18, '#2F8DA6').rect(0, 38, W, 2, '#C98F52');
  for (const [x, y, w] of [[6, 44, 12], [60, 43, 10], [88, 50, 14], [34, 51, 12]]) c.rect(x + wave[f], y, w, 1, '#C9ECE4');
  c.draw(people(looks.gideon)[8], 6, 5);
  c.draw(person({ ...looks.man, robe: C.red, scarf: C.linen }, { bob: 7, front: [6, 0], back: [-6, 0], hand: f < 4 ? [8, 6] : [6, -3], bend: 5 }), 44, 8);
  c.draw(person({ ...looks.harvester2, robe: C.purple }, { bob: 7, front: [6, 0], back: [-6, 0], hand: [9, 9], bend: 8 }), 78, 8);
});

// Ruth gleans behind the harvesters.
cover('ruth', (c, f) => {
  bands(c, 0, 10, ['#F6A35A', '#FBC878', '#FDE4A4']);
  c.ellipse(88, 17, 9, 9, '#FFF6D0');
  c.rect(0, 26, W, 30, '#E0A93A').rect(0, 26, W, 2, '#F6CF5A').rect(0, 47, W, 9, '#C98A2C');
  for (let x = 1; x < W; x += 5) c.line(x, 38, x + ((x + f) % 8 < 4 ? 1 : 0), 24, '#B9782A').rect(x + ((x + f) % 8 < 4 ? 1 : 0) - 1, 20, 2, 5, '#FCE08A');
  c.draw(shape((b) => {
    b.poly([[78, 50], [84, 34], [96, 34], [102, 50]], '#D9973A').rect(82, 33, 16, 3, '#8B4F24');
    for (let i = 0; i < 7; i++) b.line(90, 33, 78 + i * 4, 20, '#D9973A', 2).rect(77 + i * 4, 16 + (i % 2), 3, 6, '#FCE08A');
  }), 0, 0);
  for (const [x, y] of [[62, 48], [70, 50], [14, 50]]) c.line(x, y, x + 7, y - 1, '#FCE08A', 2);
  c.draw(people(looks.ruth)[f < 3 ? 6 : f < 6 ? 7 : 8], 34, 17);
});

// Elijah runs through the rain, ahead of the horses.
cover('elijah', (c, f) => {
  const flash = f === 5;
  bands(c, 0, 13, flash ? ['#8A94B8', '#A6B0CC', '#C4CCE0'] : ['#262C48', '#363F60', '#4A5678']);
  c.rect(0, 0, 46, 8, '#1A1E34').rect(30, 0, 50, 5, '#1A1E34').rect(84, 0, W, 9, '#1A1E34');
  if (flash) c.line(62, 5, 56, 16, '#FFF6C0', 2).line(56, 16, 63, 18, '#FFF6C0', 2).line(63, 18, 57, 34, '#FFF6C0', 2);
  c.rect(0, 43, W, 13, '#5A4636').rect(0, 43, W, 1, '#7A6048').rect(10, 50, 22, 2, '#7E96C0').rect(76, 52, 26, 2, '#7E96C0');
  const step = 2 + (f % 4);
  c.draw(beast(animals.horse, step), 6, 13);
  c.draw(shape((b) => b.rect(-2, 30, 12, 8, '#B43A2E').ellipse(2, 42, 5, 5, '#6B3A1C').ellipse(2, 42, 3, 3, '#D9A83A')), 0, 0);
  c.draw(people(looks.elijah)[step], 78, 14 - (f % 2));
  const random = randomFrom(4);
  for (let i = 0; i < 34; i++) {
    const [x, y] = [random() * W, (random() * H + f * 14) % H];
    c.line(x, y, x - 1, y + 3, '#A8BCE0');
  }
});

// The wall grows, and the horn calls everybody together.
cover('nehemiah', (c, f) => {
  bands(c, 0, 10, ['#F2A0A0', '#F8C0A4', '#FCE0B4']);
  c.rect(0, 46, W, 10, '#C99A5C').rect(0, 46, W, 1, '#E6C080');
  const stone = (b: Canvas, x: number, y: number) => b.rect(x, y, 14, 7, '#E8D2A8').rect(x, y + 5, 14, 2, '#C4A67C');
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    const x = i * 14 - (row % 2) * 7;
    if (row > 1 && x > 34 && x < 74 + (3 - row) * 14 - (row === 3 ? 6 : 0)) continue;
    c.draw(shape((b) => stone(b, x, 39 - row * 7)), 0, 0);
  }
  c.draw(people(looks.nehemiah)[9], 12, 14, false);
  c.draw(shape((b) => stone(b, 24, 13 - (f > 3 ? 1 : 0))), 0, 0);
  c.draw(person(looks.servant, { ...stand, hand: [7, 0] }), 86, 14, true);
  c.draw(shape((b) => b.line(84, 28, 92, 28, '#F2E4C4', 2).rect(82, 22, 4, 7, '#F2E4C4')), 0, 0);
  if (f % 4 < 2) c.rect(76, 20, 3, 1, '#B43A2E').rect(75, 24, 4, 1, '#B43A2E').rect(78, 16, 2, 1, '#B43A2E');
  c.draw(people(looks.woman)[6 + (f >> 2)], 44, 17);
});

// The ship breaks, and Paul and the others reach the land on planks.
cover('paul', (c, f) => {
  bands(c, 0, 9, ['#1E3A4C', '#2C5466', '#407286']);
  const up = wave[f];
  c.draw(shape((b) => {
    b.poly([[72, 18], [W + 2, 10], [W + 2, 42], [84, 44]], '#7B4420').poly([[70, 15], [W + 2, 7], [W + 2, 11], [71, 19]], '#C98A45').line(98, 14, 90, -4, '#5A3018', 3);
    for (const y of [22, 29, 36]) b.line(75, y + 2, W, y - 5, '#5A3018');
  }), 0, 0);
  const sea = (y: number, color: string, phase: number) => { for (let x = 0; x < W; x++) c.rect(x, Math.round(y + Math.sin(x / 7 + phase) * 2.4), 1, H, color); };
  const turn = (f / 8) * Math.PI * 2;
  sea(33, '#1F7A86', turn);
  for (let x = 4; x < W; x += 22) c.rect(x + up, 33 + Math.round(Math.sin(x / 7 + turn) * 2.4), 8, 1, '#E4F6F0');
  c.draw(people(looks.paul)[8], 26, 9 + (up >> 1));
  c.draw(shape((b) => b.rect(14, 41 + (up >> 1), 50, 4, '#C98A45').rect(14, 44 + (up >> 1), 50, 1, '#7B4420')), 0, 0);
  sea(47, '#2F9AA0', -turn);
  for (let x = 12; x < W; x += 26) c.rect(x - up, 47 + Math.round(Math.sin(x / 7 - turn) * 2.4), 9, 1, '#E4F6F0');
});

// One sheep is missing. It is alone between the rocks in the evening, and the shepherd is looking for it.
cover('lost-sheep', (c, f) => {
  bands(c, 0, 11, ['#24306A', '#3A4A8C', '#5E6CB0']);
  c.ellipse(98, 11, 7, 7, '#F6F0D0');
  for (const [x, y, k] of [[10, 5, 0], [30, 12, 3], [52, 4, 6], [74, 9, 2], [62, 17, 5]]) if (k !== f) c.rect(x, y, 1, 1, '#FFFFFF');
  c.poly([[0, 30], [24, 26], [50, 33], [W, 27], [W, H], [0, H]], '#35586A').poly([[0, 48], [60, 44], [W, 47], [W, H], [0, H]], '#24404E');
  c.draw(people(looks.shepherd)[f < 4 ? 9 : 8], 10, 2);
  c.draw(shape((b) => b.poly([[52, 48], [56, 34], [66, 31], [72, 48]], '#7C86A4').poly([[92, 48], [96, 28], [110, 25], [W + 2, 48]], '#7C86A4').poly([[62, 48], [66, 31], [72, 48]], '#5A6484').poly([[106, 48], [110, 25], [W + 2, 48]], '#5A6484')), 0, 0);
  c.draw(beast(animals.sheep, f === 6 ? 1 : 0), 70, 30, true);
  if (f > 1 && f < 5) c.draw(shape((b) => b.rect(63, 20, 8, 7, '#FFFFFF').rect(70, 27, 1, 2, '#FFFFFF').rect(66, 21, 2, 3, '#D8402E').rect(66, 25, 2, 1, '#D8402E')), 0, 0);
});

// The earth with sun and moon.
cover('creation', (c, f) => {
  c.rect(0, 0, W, H, '#0E1238');
  for (let i = 0; i < 26; i++) c.rect((i * 43) % W, (i * 29) % H, 1, 1, (i + f) % 8 === 0 ? '#5E6CB0' : '#FFFFFF');
  c.ellipse(8, 10, 21, 21, '#F08A2C').ellipse(8, 10, 18, 18, '#FBC03E').ellipse(6, 8, 13, 13, '#FFE88A');
  c.draw(shape((b) => {
    b.ellipse(63, 30, 21, 21, '#2F8DD0');
    b.on(['#2F8DD0'], (p) => {
      const x = f;
      p.poly([[48 + x, 14], [62 + x, 11], [66 + x, 20], [58 + x, 28], [50 + x, 24]], '#5CB04A').poly([[58 + x, 34], [70 + x, 32], [72 + x, 42], [64 + x, 50], [60 + x, 42]], '#5CB04A').poly([[80 + x, 18], [90 + x, 20], [88 + x, 34], [80 + x, 30]], '#5CB04A').rect(36 + x, 28, 9, 9, '#5CB04A');
      p.rect(46, 20, 14, 2, '#FFFFFF').rect(64, 28, 16, 2, '#FFFFFF').rect(50, 40, 12, 2, '#FFFFFF');
    });
  }), 0, 0);
  c.on(['#2F8DD0', '#5CB04A', '#FFFFFF'], (p) => { for (let y = 9; y < 52; y++) { const w = Math.sqrt(Math.max(0, 441 - (y - 30) ** 2)); p.rect(Math.round(63 + w - 6), y, 7, 1, '#1E4E8C'); } });
  c.draw(shape((b) => b.ellipse(103, 14, 7, 7, '#D8DCE8').rect(100, 11, 3, 3, '#A4AAC0').rect(105, 16, 2, 2, '#A4AAC0')), 0, 0);
});

// The oil does not stop until all jars are full.
cover('oil', (c, f) => {
  bands(c, 0, 20, ['#6E3A24', '#7E4830']);
  c.rect(0, 43, W, 13, '#4A2618').rect(0, 43, W, 1, '#A06C42').rect(8, 6, 15, 16, '#2A1610').rect(10, 8, 11, 12, '#6CC4E8');
  const mother: Look = { robe: C.purple, scarf: C.linen, hair: C.brown };
  c.draw(person(mother, { ...stand, hand: [8, -2] }), 30, 13);
  const jar = (x: number, y: number, r: number, full: boolean) => {
    c.draw(shape((b) => b.ellipse(x, y, r, r + 1, '#D07A44').rect(x - r + 3, y - r - 4, r * 2 - 5, 5, '#D07A44').rect(x - r + 2, y - r - 5, r * 2 - 3, 2, '#F0A870').rect(x - r + 2, y - 2, 2, 4, '#F0A870')), 0, 0);
    if (full) c.rect(x - r + 3, y - r - 5, r * 2 - 5, 1, '#FCDA4F');
  };
  c.draw(shape((b) => b.poly([[46, 20], [54, 17], [58, 23], [52, 28], [46, 27]], '#D07A44').rect(56, 19, 4, 4, '#F0A870')), 0, 0);
  jar(66, 44, 9, true);
  for (let y = 23; y < 31; y++) c.rect(60 + Math.min(4, (y - 22) >> 0), y, 3, 1, (y + f) % 4 < 2 ? '#FCDA4F' : '#F2B42C');
  c.rect(64, 30, 3, 2, '#FCDA4F');
  jar(88, 46, 7, f > 2);
  jar(107, 44, 9, f > 5);
  jar(14, 47, 7, true);
});

// In the morning small white grains lie on the ground around the tents.
cover('manna', (c, f) => {
  bands(c, 0, 9, ['#F6B48A', '#FBD0A0', '#FDE8C0']);
  c.poly([[0, 27], [20, 14], [44, 27], [70, 17], [W, 27]], '#D09A78').rect(0, 26, W, 30, '#E0B678').rect(0, 26, W, 2, '#F2D29A');
  for (const [x, color, dark] of [[70, '#B43A4A', '#7E2434'], [94, '#3468B0', '#1E4478']] as const) c.draw(shape((b) => b.poly([[x, 36], [x + 12, 14], [x + 24, 36]], color).poly([[x + 8, 36], [x + 12, 20], [x + 16, 36]], dark)), 0, 0);
  const random = randomFrom(6);
  for (let i = 0; i < 46; i++) c.rect(random() * W, 38 + random() * 17, 2, 1, (i + f) % 8 === 0 ? '#C98A2C' : '#FFFFFF');
  c.draw(person(looks.sister, f < 4 ? { ...stand, bob: 2, front: [4, 0], back: [-4, 0], hand: [6, 9], bend: 6 } : { ...stand, bob: 1, front: [3, 0], back: [-3, 0], hand: [5, 7], bend: 3 }), 26, 18);
  c.draw(shape((b) => b.poly([[50, 41], [62, 41], [60, 51], [52, 51]], '#B9763B').rect(49, 40, 14, 2, '#E8B878').ellipse(56, 39, 4, 2, '#FFFFFF')), 0, 0);
});

// So many fish that the net is hard to pull.
cover('net', (c, f) => {
  bands(c, 0, 9, ['#F9B48A', '#FCD4A0']);
  c.ellipse(20, 18, 8, 8, '#FFF6D0').rect(0, 18, W, 38, '#2F8DB0').rect(0, 18, W, 1, '#A8E0E8').rect(0, 40, W, 16, '#1F6A92');
  const pull = f < 4 ? 0 : 1;
  c.draw(people({ robe: C.teal, hair: C.brown, beard: C.brown, belt: C.wood })[f < 4 ? 6 : 8], 14, 0);
  c.draw(shape((b) => b.poly([[-2, 26], [50, 26], [44, 40], [-2, 40]], '#9C5C2C').rect(-2, 25, 55, 3, '#D79A54').rect(-2, 33, 48, 1, '#7B4420')), 0, 0);
  const catchOf = new Canvas(W, H);
  for (const [i, [x, y]] of [[54, 24], [70, 21], [86, 25], [60, 33], [77, 32], [93, 35], [66, 42], [84, 43]].entries()) catchOf.draw(fish((f + i) % 4 < 2 ? 0 : 1, i % 3 === 1 ? ['#3A3F55', '#5E647E', '#A8B4CC', '#E4ECF6'] : undefined), x - pull, y, i % 2 === 0);
  c.draw(catchOf, 0, 0);
  const rope = '#F2E4C4';
  c.line(38, 20, 54 - pull, 24, rope);
  for (let i = 0; i < 6; i++) c.line(54 - pull + i * 9, 22 - (i % 2), 62 - pull + i * 7, 54, rope).line(54 - pull + (i < 3 ? 0 : 4), 24 + i * 6, 112 - pull - (i > 2 ? 4 : 0), 22 + i * 6, rope);
});

// Five loaves and two fish.
cover('bread', (c, f) => {
  bands(c, 0, 9, ['#F6A35A', '#FBC878']);
  c.rect(0, 18, W, 38, '#7EB04E').rect(0, 18, W, 1, '#A8D070');
  const crowd = [looks.man, looks.woman, looks.naomi, looks.harvester, looks.sister, looks.shepherd, looks.child];
  crowd.forEach((look, i) => c.draw(people(look)[(f + i) % 8 === 0 ? 1 : 0], -2 + i * 17, look === looks.child || look === looks.sister ? -9 : -4, i > 3));
  c.rect(0, 29, W, 27, '#6E9E42');
  c.draw(shape((b) => {
    b.poly([[22, 38], [96, 38], [88, 54], [30, 54]], '#9C5C2C');
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) b.rect(29 + i * 7 + (row % 2) * 3, 42 + row * 4, 4, 1, '#D79A54');
  }), 0, 0);
  for (const [x, y] of [[36, 32], [54, 30], [72, 32], [45, 37], [63, 37]]) c.draw(shape((b) => b.ellipse(x, y, 8, 4, '#D08A42').ellipse(x - 1, y - 1, 6, 2, '#F0B868').rect(x - 3, y - 2, 1, 3, '#FFE4A8').rect(x + 1, y - 2, 1, 3, '#FFE4A8')), 0, 0);
  c.draw(fish(f < 4 ? 0 : 1, ['#3A3F55', '#5E647E', '#A8B4CC', '#E4ECF6']), 78, 30);
  c.draw(fish(f < 4 ? 1 : 0, ['#3A3F55', '#5E647E', '#A8B4CC', '#E4ECF6']), 21, 31, true);
  c.draw(shape((b) => b.rect(20, 41, 78, 3, '#D79A54')), 0, 0);
});

// Isaac's men dig in the dry valley and find fresh water.
cover('wells', (c, f) => {
  bands(c, 0, 9, ['#6CC4E8', '#A8DCEC']);
  c.ellipse(96, 8, 6, 6, '#FFF6D0').poly([[0, 24], [30, 13], [60, 22], [92, 14], [W, 23], [W, 30], [0, 30]], '#D9A06A').rect(0, 23, W, 33, '#E8BC7C').rect(0, 48, W, 8, '#C9945A');
  c.draw(people({ ...looks.man, robe: C.purple })[f < 4 ? 9 : 8], 8, 15);
  c.draw(people(looks.harvester2)[f < 4 ? 9 : 8], 88, 15, true);
  c.draw(shape((b) => {
    b.ellipse(58, 38, 22, 5, '#A89484').ellipse(58, 38, 17, 3, '#4CB4E0').rect(36, 40, 45, 10, '#C9B49C');
    for (let i = 0; i < 6; i++) b.rect(43 + i * 7, 41, 1, 4, '#8E7868').rect(39 + i * 7, 46, 1, 4, '#8E7868');
    b.rect(36, 45, 45, 1, '#8E7868');
  }), 0, 0);
  // The water bubbles up, drops jump.
  c.rect(47 + wave[f], 37, 9, 1, '#C4ECF8').rect(62 - wave[f], 39, 8, 1, '#C4ECF8');
  for (const [x, k] of [[48, 0], [54, 3], [60, 1], [66, 5]]) {
    const at = (f + k) % 8;
    c.draw(shape((b) => b.rect(x, 34 - [0, 6, 10, 12, 12, 10, 6, 0][at], 3, 3, '#4CB4E0')), 0, 0);
  }
});

// Zacchaeus is so small that he climbs into a tree.
cover('zacchaeus', (c, f) => {
  bands(c, 0, 10, ['#6CC4E8', '#A8DCEC', '#DCF2EC']);
  c.rect(0, 30, W, 26, '#E0B678').rect(0, 30, W, 1, '#F2D29A');
  c.draw(shape((b) => b.poly([[52, 56], [56, 30], [48, 20], [54, 18], [60, 24], [68, 18], [72, 21], [65, 30], [68, 56]], '#8A5A34').rect(28, 28, 60, 4, '#8A5A34')), 0, 0);
  c.draw(shape((b) => { for (const [x, y, r] of [[28, 14, 12], [44, 4, 10], [76, 4, 11], [92, 13, 12], [18, 21, 7], [103, 21, 7]]) b.ellipse(x, y, r, r - 2, '#3F8F3E'); }), 0, 0);
  for (const [x, y] of [[26, 8], [46, 2], [72, 1], [92, 7], [36, 14], [84, 14]]) c.rect(x, y, 6, 2, '#74B84E');
  const small: Look = { robe: C.purple, scarf: C.teal, beard: C.brown, belt: C.gold, short: true };
  c.draw(person(small, { ...stand, hand: f < 4 ? [7, -6] : [7, -4], blink: f === 6 }), 50, -1);
  c.draw(shape((b) => { for (const [x, y, r] of [[44, 32, 6], [58, 34, 6], [73, 32, 6]]) b.ellipse(x, y, r, r - 2, '#4FA046'); }), 0, 0);
  c.rect(40, 29, 5, 1, '#8CCB5C').rect(69, 29, 5, 1, '#8CCB5C');
  // The crowd that he cannot look over.
  [looks.harvester, looks.woman, looks.man, looks.naomi, looks.shepherd, looks.harvester2].forEach((look, i) => c.draw(people(look)[(f + i * 2) % 8 === 0 ? 1 : 0], [-3, 13, 29, 66, 82, 98][i], 31 + (i % 2) * 2, i < 3));
});

// Seven good years and seven years of famine: Joseph has saved grain.
cover('joseph', (c, f) => {
  const half = 58;
  c.rect(0, 0, half, H, '#5CB8E8').rect(0, 12, half, 14, '#94D4F0').rect(half, 0, W, H, '#D88A50').rect(half, 12, W, 14, '#EAB074');
  c.rect(0, 30, half, 26, '#E0A93A').rect(half, 30, W, 26, '#9A6A44');
  c.ellipse(105, 9, 7, 7, '#FFF0C0');
  for (let i = 0; i < 7; i++) {
    const [x, lean] = [4 + i * 6, (i + f) % 8 < 4 ? 0 : 1];
    c.line(x, 52, x + lean, 26, '#8B5A1E').ellipse(x + lean, 21, 2, 7, '#B9782A').ellipse(x + lean, 20, 1, 6, '#FCE08A');
  }
  for (let i = 0; i < 7; i++) {
    const x = 82 + i * 5;
    c.line(x, 50, x + 1, 32, '#5A3A28').line(x + 1, 32, x + 3, 34, '#5A3A28').rect(x + 2, 34, 1, 5, '#7A5238');
  }
  for (const [x, y] of [[74, 50], [92, 53], [106, 51]]) c.line(x, y, x + 6, y + 2, '#6E4A30').line(x + 6, y + 2, x + 9, y, '#6E4A30');
  c.draw(shape((b) => b.poly([[42, 52], [42, 22], [48, 12], [58, 8], [68, 12], [74, 22], [74, 52]], '#BE8A58').rect(66, 20, 8, 32, '#A06C42').rect(48, 24, 20, 28, '#4A2618').rect(49, 32, 18, 20, '#F2B42C').rect(49, 31, 18, 2, '#FCE08A')), 0, 0);
  c.draw(people({ robe: C.linen, hair: C.night, belt: C.gold, cloak: C.gold })[f < 5 ? 0 : 1], 46, 20);
});

// Joseph runs out into the light. Potiphar's wife keeps only his garment (Genesis 39:12).
cover('joseph-flees', (c, f) => {
  c.rect(0, 0, W, H, '#D9A05E').rect(0, 0, W, 5, '#68341B').rect(0, 11, W, 3, '#C43A2B').rect(0, 15, W, 2, '#255BA8').rect(0, 46, W, 10, '#9C6A40');
  for (const x of [4, 34, 64]) c.rect(x, 5, 5, 41, '#B97F45');
  c.poly([[88, 46], [W, 46], [W, 56], [50, 56]], '#F2C878').rect(88, 8, 29, 38, '#FFF3C4').rect(88, 38, 29, 8, '#6DB33F').rect(86, 6, 2, 40, '#7A4A2A').rect(86, 6, 31, 2, '#7A4A2A');
  const y = wave[f] > 1 ? 1 : 0;
  c.draw(shape((b) => b.poly([[21, 32], [38, 30 + y], [41, 36 + y], [35, 45 + y], [27, 41], [23, 38]], C.teal[2]).line(26, 34, 34, 42 + y, C.teal[1])), 0, 0);
  c.draw(person({ robe: C.purple, hair: C.night, belt: C.gold }, { ...stand, hand: [6, 2] }), 6, 19);
  c.draw(people(looks.servant)[2 + (f % 4)], 58, 18);
});
