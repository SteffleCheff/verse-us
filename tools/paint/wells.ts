import { animals, beast } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, rock, sky, tree } from './scenery.ts';

const ART = 'src/missions/wells/art';
const dry = ['#8A7A34', '#A8963E', '#C6B354', '#DCCB72', '#EFE3A0'];
const soil = ['#5A3420', '#7A4A2A', '#935C34', '#AD7242', '#C48A56'];
const dark = ['#24130C', '#321C12', '#3E2518'];
const isaac: Look = { ...looks.man, robe: C.purple };

/** A round well of stones, y is the ground. */
function well(c: Canvas, x: number, y: number) {
  const w = new Canvas(c.w, c.h);
  w.ellipse(x, y - 14, 20, 7, '#8E8878').ellipse(x, y - 14, 15, 4, C.sky[1]).rect(x - 10, y - 15, 10, 1, C.sky[3]);
  w.rect(x - 20, y - 13, 41, 13, '#A39C88');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) w.rect(x - 20 + i * 7 + (j % 2) * 3, y - 12 + j * 4, 6, 3, ['#C2BBA4', '#8E8878', '#B2AA94'][(i + j) % 3]);
  w.ellipse(x, y - 14, 20, 7, '#D6CFB8').ellipse(x, y - 14, 16, 5, '#3A5F86').ellipse(x, y - 13, 15, 4, C.sky[1]).rect(x - 9, y - 14, 9, 1, C.sky[3]);
  c.draw(w.outline(), 0, 0);
}
function tent(c: Canvas, x: number, y: number, w: number) {
  const t = new Canvas(c.w, c.h);
  t.poly([[x, y - w * 0.6], [x + w * 0.62, y], [x - w * 0.62, y]], '#7C5A44').poly([[x, y - w * 0.6], [x + w * 0.62, y], [x + w * 0.2, y]], '#5E4232').poly([[x, y - w * 0.42], [x + w * 0.16, y], [x - w * 0.16, y]], '#2A1810');
  t.line(x - w * 0.36, y - w * 0.24, x - w * 0.12, y - w * 0.24, C.red[2]);
  c.draw(t.outline(), 0, 0);
}

// Each well has its own valley above the ground.
for (const [name, seed] of [['valley-0', 4], ['valley-1', 23], ['valley-2', 51]] as const) {
  const c = new Canvas(480, 270);
  const last = name === 'valley-2';
  const grass = last ? ['#5A8A34', '#78A840', '#98C254', '#B4D672', '#D6ECA0'] : dry;
  sky(c, 78, C.sky, seed);
  cloud(c, 60 + seed, 16, 46);
  cloud(c, 300 + seed, 24, 56);
  hills(c, 80, 34, ['#B98F6A', '#CFA880', '#E2C29C'], seed, 92);
  hills(c, 90, 16, [grass[1], grass[2], grass[3]], seed + 7, 100);
  ground(c, 84, 104, grass, seed, 0.06);
  for (const x of [30, 96, 410, 452]) tree(c, x + (seed % 20), 88, last ? 24 : 16, x);
  for (let i = 0; i < 4; i++) tent(c, 190 + i * 38, 90 + (i % 2) * 2, 26);
  for (const [x, y] of [[140, 98], [360, 96]]) last ? bush(c, x, y, 22, 8) : rock(c, x, y, 16, 9, x);
  // The dark inside of the ground: earth and stones lie on it as pictures of their own.
  const random = randomFrom(seed);
  c.rect(0, 102, 480, 168, dark[1]);
  for (let i = 0; i < 900; i++) c.rect(random() * 480, 103 + random() * 166, 3 + random() * 5, 1, dark[i % 3]);
  // The ground around the field cannot be dug.
  for (const [x, w] of [[0, 16], [464, 16]]) for (let i = 0; i < 260; i++) c.rect(x + random() * w, 102 + random() * 168, 3, 2, soil[Math.floor(random() * 3)]);
  for (let i = 0; i < 1200; i++) c.rect(random() * 480, 242 + random() * 28, 4 + random() * 5, 1, soil[Math.floor(random() * 2)]);
  c.rect(0, 101, 480, 1, grass[4]).rect(0, 102, 480, 1, grass[1]);
  c.save(`${ART}/${name}.png`);
}
{
  const cell = (seed: number, tones: string[]) => {
    const c = new Canvas(28, 28, tones[2]);
    const random = randomFrom(seed);
    for (let i = 0; i < 60; i++) c.rect(random() * 28, random() * 28, 2 + random() * 5, 1, tones[1 + Math.floor(random() * 3)]);
    for (let i = 0; i < 4; i++) c.rect(3 + random() * 20, 3 + random() * 20, 3, 2, tones[4]).rect(3 + random() * 20, 4 + random() * 20, 2, 2, tones[0]);
    return c.rect(0, 27, 28, 1, tones[1]).rect(27, 0, 1, 28, tones[1]);
  };
  const stone = (seed: number) => {
    const c = cell(seed, soil);
    c.ellipse(14, 15, 13, 12, C.line).ellipse(14, 15, 12, 11, '#7C7F92').ellipse(12, 12, 9, 7, '#A2A5B4').ellipse(10, 9, 5, 3, '#C9CBD6');
    return c.line(16, 14, 20, 21, '#565A70').line(16, 14, 12, 19, '#565A70');
  };
  // Four kinds of earth, two stones, and the earth in which the water glints.
  const damp = cell(9, ['#33241E', '#4A3226', '#5C3F2E', '#6E4E38', '#7FA8C8']);
  for (const [x, y] of [[8, 8], [18, 13], [11, 20]]) damp.rect(x, y, 3, 4, C.sky[2]).rect(x + 1, y - 2, 1, 2, C.sky[3]);
  saveSheet(ART, 'ground', [cell(1, soil), cell(2, soil), cell(3, soil), cell(4, soil), stone(5), stone(6), damp]);
}
saveSheet(ART, 'isaac', personFrames(isaac));
// The servant holds his spade in every frame.
saveSheet(ART, 'digger', personFrames({ ...looks.harvester2, item: (c, x, y) => c.line(x + 1, y - 7, x + 1, Math.min(29, y + 7), C.wood[4]).rect(x - 1, Math.min(28, y + 6), 5, 5, '#A2A5B4') }));
saveSheet(ART, 'drop', [0, 1].map((full) => {
  const c = new Canvas(10, 12);
  c.poly([[5, 0], [9, 6], [7, 11], [3, 11], [1, 6]], full ? C.sky[1] : '#4A4E66');
  if (full) c.rect(3, 6, 2, 3, C.sky[3]);
  return c.outline();
}));
{
  const c = new Canvas(46, 26);
  well(c, 23, 24);
  c.save(`${ART}/well.png`);
}

saveCard(
  'wells',
  cardFramesOf((c, frame) => {
    sky(c, 34, C.sky, 8);
    cloud(c, 90 + frame, 9, 34);
    hills(c, 36, 16, ['#B98F6A', '#CFA880', '#E2C29C'], 6, 48);
    ground(c, 42, 74, dry, 3, 0.07);
    tent(c, 128, 46, 30);
    c.draw(beast(animals.sheep, frame % 2), 66, 36);
    c.draw(beast(animals.sheep, (frame + 1) % 2), 130, 44, true);
    well(c, 106, 70);
    if (frame % 2) c.rect(98, 55, 7, 1, C.sky[3]);
    portrait(c, 36, 42, { ...looks.man, robe: C.purple }, {
      blink: frame === 2,
      hand: [22, 7],
      hold: (p, x, y) => p.line(x + 1, y - 26, x + 1, y + 26, C.wood[3], 3).rect(x - 3, y + 20, 10, 12, '#A2A5B4').rect(x - 3, y + 20, 10, 2, '#C9CBD6'),
    });
  }),
);
