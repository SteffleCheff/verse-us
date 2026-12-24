import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, person } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, rock, sky, water } from './scenery.ts';

const ART = 'src/missions/paulus/art';
const gray = ['#6E7C92', '#8D9BAE', '#AEBAC8', '#D0D8DF'];
const sea = ['#1F5876', '#2F7796', '#55A0B8', '#B5DCE4'];
const sand = ['#B8896F', '#D9A878', '#F0CB97', '#F8DDAE', '#FFF0CC'];

/** The ship, stuck and broken at the back. */
function wreck(c: Canvas, x: number, y: number) {
  const s = new Canvas(c.w, c.h);
  s.poly([[x, y - 26], [x + 12, y - 18], [x + 74, y - 18], [x + 92, y - 32], [x + 82, y], [x + 16, y]], C.wood[2]);
  s.on([C.wood[2]], (p) => {
    for (let j = 0; j < 30; j += 5) p.rect(x, y - 32 + j, 96, 1, C.wood[1]).rect(x, y - 31 + j, 96, 1, C.wood[3]);
    p.rect(x + 74, y - 34, 20, 34, C.wood[1]);
  });
  // The back is broken open, the mast leans.
  s.poly([[x + 52, y - 19], [x + 58, y - 8], [x + 63, y - 13], [x + 68, y], [x + 76, y], [x + 74, y - 19]], C.wood[0]);
  s.line(x + 38, y - 18, x + 30, y - 66, C.wood[1], 3).line(x + 14, y - 52, x + 54, y - 60, C.wood[2], 2);
  s.poly([[x + 16, y - 51], [x + 34, y - 55], [x + 33, y - 32], [x + 26, y - 38], [x + 20, y - 30]], C.linen[1]).poly([[x + 38, y - 56], [x + 52, y - 59], [x + 46, y - 42]], C.linen[2]);
  c.draw(s.outline(), 0, 0);
}

{
  const c = new Canvas(480, 110);
  sky(c, 92, gray, 5);
  for (const [x, y, w] of [[20, 24, 80], [130, 12, 60], [220, 30, 96], [350, 16, 74], [430, 38, 50]]) cloud(c, x, y, w, '#E4E9ED', '#A3AEBC');
  water(c, 88, 110, 3, sea);
  c.save(`${ART}/sky.png`);
}
{
  // Repeats without a seam: bars that leave on the right come in on the left.
  const c = new Canvas(240, 170);
  const random = randomFrom(5);
  c.rect(0, 0, 240, 170, sea[1]);
  for (let i = 0; i < 900; i++) {
    const y = random() * 170;
    const [x, w, tone] = [random() * 240, 4 + random() * (4 + y / 14), sea[random() < 0.45 ? 2 : random() < 0.8 ? 0 : 3]];
    c.rect(x, y, w, 1, tone).rect(x - 240, y, w, 1, tone);
  }
  c.save(`${ART}/sea.png`);
}
// Crests of foam that roll over the open sea: each one rises, breaks and sinks.
saveSheet(ART, 'crest', [2, 4, 6, 5, 3].map((h, frame) => {
  const c = new Canvas(56, 14);
  c.poly([[2, 12], [16, 12 - h], [36, 11 - h], [54, 12]], sea[0]).poly([[8, 12], [18, 13 - h], [35, 12 - h], [48, 12]], sea[2]);
  for (let i = 0; i < 9; i++) c.rect(15 + i * 2.6, 11 - h + (i % 3), 4, 1 + (frame > 1 && i % 2 ? 1 : 0), i % 3 ? '#FFFFFF' : sea[3]);
  if (frame > 2) for (let i = 0; i < 8; i++) c.rect(8 + i * 5, 10 + (i % 2), 3, 1, sea[3]);
  return c;
}));
{
  const c = new Canvas(110, 76);
  wreck(c, 8, 70);
  for (let i = 0; i < 12; i++) c.rect(4 + i * 8, 69 + (i % 3), 9, 2, i % 2 ? sea[3] : '#FFFFFF');
  c.save(`${ART}/wreck.png`);
}
{
  const c = new Canvas(330, 196);
  const back = new Canvas(330, 196);
  hills(back, 34, 26, ['#6B7F5A', '#87996A', '#A5B57F'], 9, 60);
  ground(back, 40, 196, sand, 7, 0.05);
  for (let y = 0; y < 196; y++) {
    const edge = Math.round(48 + Math.sin(y / 13) * 6 - y * 0.16 + (y < 40 ? (40 - y) * 0.9 : 0));
    for (let x = edge; x < 330; x++) c.px(x, y, back.get(x, y));
    if (y >= 40) c.rect(edge - 5, y, 6, 1, '#FFFFFF').rect(edge - 11, y, 4, 1, y % 3 ? sea[3] : '#FFFFFF').rect(edge + 1, y, 8, 1, sand[1]);
  }
  for (const [x, y, w] of [[120, 52, 26], [300, 60, 34], [222, 50, 20]]) rock(c, x, y, w, w * 0.6, x);
  for (const [x, y, w] of [[160, 54, 22], [260, 56, 26], [320, 190, 34]]) bush(c, x, y, w, x);
  c.save(`${ART}/beach.png`);
}
{
  const c = new Canvas(100, 12);
  c.rect(1, 2, 98, 8, C.wood[2]).rect(1, 2, 98, 2, C.wood[4]).rect(1, 6, 98, 1, C.wood[1]).rect(1, 9, 98, 1, C.wood[0]);
  for (const x of [14, 44, 80]) c.rect(x, 4, 9, 1, C.wood[1]).px(x + 20, 5, C.wood[0]);
  c.rect(0, 4, 2, 3, C.wood[3]).rect(98, 3, 2, 5, C.wood[1]).outline().save(`${ART}/plank.png`);
}
// Things that float in the water, and a wave in two frames.
const barrel = new Canvas(36, 24);
barrel.ellipse(17, 14, 13, 7, C.wood[2]).on([C.wood[2]], (p) => p.rect(4, 8, 28, 3, C.wood[4]).rect(9, 5, 2, 20, C.gray[1]).rect(24, 5, 2, 20, C.gray[1])).outline();
const beam = new Canvas(36, 24);
beam.line(3, 18, 32, 10, C.wood[2], 5).line(3, 16, 32, 8, C.wood[4], 1).line(12, 8, 20, 20, C.wood[3], 3).outline();
const stone = new Canvas(36, 24);
rock(stone, 18, 21, 30, 18, 4, ['#2B2F3E', '#4C566B', '#76839A', '#9FACBE', '#C6D0DB']);
for (const thing of [barrel, beam, stone]) for (let i = 0; i < 6; i++) thing.rect(2 + i * 6, 20 + (i % 2), 5, 2, i % 2 ? sea[3] : '#FFFFFF');
saveSheet(ART, 'driftwood', [barrel, beam, stone]);
saveSheet(
  ART,
  'wave',
  [0, 1, 2].map((frame) => {
    const c = new Canvas(44, 130);
    for (let y = 0; y < 130; y++) {
      const x = 12 + Math.sin(y / 15 + frame) * 5 + Math.sin(y / 6) * 1.5;
      const thin = Math.min(1, Math.min(y, 130 - y) / 22);
      c.rect(x, y, 17 * thin, 1, sea[2]).rect(x + 14 * thin, y, 9 * thin, 1, sea[0]).rect(x - 5 * thin, y, 7 * thin, 1, '#FFFFFF');
      if ((y + frame * 2) % 7 < 3) c.rect(x - 9 * thin, y, 4 * thin, 1, sea[3]);
    }
    return c;
  }),
);
saveSheet(
  ART,
  'fire',
  [0, 1, 2].map((frame) => {
    const c = new Canvas(24, 26);
    const lean = frame - 1;
    c.poly([[4, 21], [6, 10], [9 + lean, 13], [12 + lean, 2 + frame], [15, 12], [18 - lean, 8], [20, 21]], '#E0412F').poly([[7, 21], [9, 14], [12 + lean, 8], [16, 15], [17, 21]], '#F6A53A').poly([[9, 21], [12, 14], [15, 21]], '#FFF0A0');
    return c.line(2, 22, 21, 19, C.wood[2], 3).line(2, 19, 21, 23, C.wood[1], 3).outline();
  }),
);
/** Someone in the water who holds on: only head, shoulders and one arm are seen. */
saveSheet(
  ART,
  'swimmers',
  [looks.man, looks.servant, looks.harvester, looks.paul].map((look) => {
    const whole = person({ ...look, item: undefined }, { bob: 0, front: [2, 0], back: [-3, 0], hand: [8, 0], bend: 0 });
    const c = new Canvas(24, 26);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 24; x++) c.px(x, y, whole.get(x, y));
    for (let i = 0; i < 5; i++) c.rect(i * 5, 19 + (i % 2), 5, 3, i % 2 ? sea[3] : '#FFFFFF');
    return c;
  }),
);

saveCard(
  'paulus',
  cardFramesOf((c, frame) => {
    sky(c, 30, gray, 4);
    cloud(c, 14 + frame, 9, 36, '#E4E9ED', '#A3AEBC');
    cloud(c, 104 - frame, 14, 40, '#E4E9ED', '#A3AEBC');
    const s = new Canvas(156, 74);
    water(s, 28, 74, 6, sea, frame * 3);
    const small = new Canvas(110, 76);
    wreck(small, 0, 70);
    c.draw(s, 0, 0);
    // The ship lies far behind, so every second point is enough.
    for (let y = 0; y < 76; y += 2) for (let x = 0; x < 110; x += 2) if (small.get(x, y)) c.px(100 + x / 2, y / 2 - 2, small.get(x, y));
    for (let x = 0; x < 60; x++) c.rect(x, 56 + Math.sin(x / 7) * 2 + x * 0.24, 1, 20, x % 9 < 4 ? sand[3] : sand[2]);
    const swimmer = person({ ...looks.servant }, { bob: 0, front: [2, 0], back: [-3, 0], hand: [8, 0], bend: 0 });
    for (const [x, y, k] of [[128, 38, 1], [84, 32, 2]]) {
      const lift = (frame + k) % 4 === 0 ? 1 : 0;
      for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) if (swimmer.get(i, j)) c.px(x + 23 - i, y + j + lift, swimmer.get(i, j));
      c.line(x - 14, y + 20 + lift, x + 20, y + 18 + lift, C.wood[3], 3).line(x - 14, y + 22 + lift, x + 20, y + 20 + lift, C.wood[0]);
      for (let i = 0; i < 6; i++) c.rect(x - 12 + i * 6, y + 22 + (i % 2), 5, 1, '#FFFFFF');
    }
    portrait(c, 100, 47, { ...looks.man, robe: C.olive, scarf: undefined, hair: C.night }, { flip: true, hand: [18, 1], blink: frame === 3 });
    portrait(c, 44, 34, looks.paul, { blink: frame === 1, hand: [27, 10] });
    c.line(74, 70, 128, 60, C.wood[3], 6).line(74, 67, 128, 57, C.wood[4], 1).line(74, 73, 128, 63, C.wood[0], 1);
    for (let i = 0; i < 26; i++) c.rect(((i * 13 + frame * 2) % 104) + 54, 69 + (i % 3) * 2, 6, 1, i % 2 ? '#FFFFFF' : sea[3]);
  }),
);
