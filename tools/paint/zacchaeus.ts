import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, house, palm, sky } from './scenery.ts';

const ART = 'src/missions/zacchaeus/art';
const sand = ['#A8794E', '#C8965F', '#DFB67C', '#EFD09A', '#FBE6BC'];
const bark = ['#4A2A18', '#6E4426', '#8E5E36', '#AD7C4A', '#C99C66'];
const leaf = ['#245A2A', '#3A7C32', '#57A03E', '#7FC04E', '#B2DC74'];
const zacchaeus: Look = { robe: C.purple, scarf: C.teal, beard: C.brown, belt: C.gold, short: true };

/** A thick clump of the big leaves of the sycamore tree. */
function clump(c: Canvas, x: number, y: number, rx: number, ry: number, seed: number, tones = leaf) {
  const random = randomFrom(seed);
  const p = new Canvas(c.w, c.h);
  for (let i = 0; i < (rx * ry) / 9; i++) {
    const [a, r] = [random() * Math.PI * 2, Math.sqrt(random())];
    const [lx, ly] = [x + Math.cos(a) * r * rx, y + Math.sin(a) * r * ry];
    const tone = Math.min(4, Math.max(0, Math.round(2 - (ly - y) / ry - (lx - x) / rx / 2 + (random() - 0.5) * 1.6)));
    p.ellipse(lx, ly, 4, 3, tones[Math.max(0, tone - 1)]).ellipse(lx, ly - 1, 3, 2, tones[tone]).px(lx, ly, tones[Math.max(0, tone - 1)]);
  }
  c.draw(p.outline(), 0, 0);
}

{
  // The town far below; the picture moves slowly while he climbs.
  const c = new Canvas(480, 480);
  sky(c, 370, C.sky, 5);
  for (const [x, y, w] of [[40, 60, 60], [300, 30, 74], [180, 130, 50], [380, 170, 66], [60, 230, 70], [270, 270, 54]]) cloud(c, x, y, w);
  hills(c, 370, 40, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 9, 390);
  hills(c, 384, 18, ['#8FA24E', '#A9BC60', '#C4D47C'], 4, 400);
  ground(c, 392, 480, sand, 6, 0.05);
  for (let i = 0; i < 11; i++) house(c, -10 + i * 46, 412 + (i % 3) * 3, 34 + (i % 3) * 6, 26 + ((i * 7) % 4) * 6, i + 1);
  for (const [x, h] of [[30, 40], [118, 52], [350, 46], [446, 56]]) palm(c, x, 424, h, x);
  c.save(`${ART}/town.png`);
}
{
  // The road at the foot of the tree.
  const c = new Canvas(480, 110);
  ground(c, 0, 110, sand, 8, 0.07);
  const random = randomFrom(4);
  for (let i = 0; i < 160; i++) c.rect(random() * 480, 2 + random() * 106, 3 + random() * 4, 1, sand[random() < 0.5 ? 0 : 4]);
  for (const [x, s] of [[20, 26], [120, 18], [372, 20], [462, 30]]) bush(c, x, 8, s, x);
  c.save(`${ART}/road.png`);
}
{
  // One piece of trunk, which repeats up the tree.
  const c = new Canvas(56, 50);
  const random = randomFrom(12);
  c.rect(0, 0, 56, 50, bark[2]).rect(0, 0, 8, 50, bark[3]).rect(3, 0, 3, 50, bark[4]).rect(42, 0, 14, 50, bark[1]).rect(50, 0, 6, 50, bark[0]);
  for (let i = 0; i < 90; i++) c.rect(2 + random() * 50, random() * 50, 1, 3 + random() * 7, bark[Math.floor(random() * 4)]);
  for (const [x, y] of [[20, 14], [34, 36]]) c.ellipse(x, y, 5, 4, bark[0]).ellipse(x, y, 3, 2, bark[1]).rect(x - 3, y - 4, 5, 1, bark[4]);
  c.rect(0, 0, 1, 50, C.line).rect(55, 0, 1, 50, C.line);
  c.save(`${ART}/trunk.png`);
}
// A strong and a thin branch. Their left end grows out of the trunk; the game shows as much as it needs.
saveSheet(ART, 'branch', [false, true].map((thin) => {
  const c = new Canvas(190, 16);
  const random = randomFrom(thin ? 8 : 3);
  const [h, tones] = thin ? [4, ['#7A6A2E', '#A39240', '#C4B45A', '#DDD084', '#EEE6AE']] : [9, bark];
  for (let x = 0; x < 190; x++) {
    const grow = x < 22 ? Math.round((22 - x) / 5) : 0;
    c.rect(x, 1, 1, h + grow + 2, C.line).rect(x, 2, 1, h + grow, tones[2]).rect(x, 2, 1, 1, tones[4]).rect(x, 3, 1, 1, tones[3]).rect(x, h + grow, 1, 2, tones[1]);
  }
  for (let i = 0; i < (thin ? 24 : 70); i++) c.rect(random() * 186, 4 + random() * (h - 4), 4 + random() * 5, 1, tones[1 + Math.floor(random() * 2)]);
  return c;
}));
saveSheet(ART, 'tip', [0].map(() => {
  const c = new Canvas(44, 34);
  clump(c, 21, 17, 17, 11, 5);
  return c;
}));
saveSheet(ART, 'leaves', [0, 1].map((i) => {
  const c = new Canvas(36, 46);
  clump(c, 18, 23, 13, 19, 7 + i);
  for (const [x, y] of [[12, 16], [22, 28], [15, 34]]) c.ellipse(x, y, 3, 3, '#7A2E3E').ellipse(x, y, 2, 2, '#C85A5A').px(x - 1, y - 1, '#F0A090');
  return c;
}));
saveSheet(ART, 'canopy', [0, 1, 2].map((i) => {
  const c = new Canvas(150, 80);
  const deep = ['#1C4A2A', '#28602E', '#357636', '#458C3E', '#5AA24A'];
  clump(c, 74, 40, 62, 28, 20 + i, deep);
  return c;
}));
saveSheet(ART, 'twig', [0].map(() => {
  const c = new Canvas(16, 40);
  c.line(8, 0, 7, 14, bark[1], 2).line(7, 14, 9, 30, bark[2], 2).line(9, 30, 8, 36, bark[3], 2);
  for (const [x, y] of [[4, 10], [11, 18], [5, 26], [11, 34]]) c.ellipse(x, y, 3, 2, leaf[2]).rect(x - 2, y - 1, 3, 1, leaf[4]);
  return c.outline();
}));
saveSheet(ART, 'zacchaeus', personFrames(zacchaeus));

saveCard(
  'zacchaeus',
  cardFramesOf((c, frame) => {
    sky(c, 52, C.sky, 8);
    cloud(c, 104 + frame, 8, 36);
    hills(c, 54, 14, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 6, 62);
    ground(c, 58, 74, sand, 3, 0.07);
    for (let i = 0; i < 4; i++) house(c, 84 + i * 20, 62, 17, 14 + (i % 2) * 5, i + 2);
    // Many people wait at the road.
    for (let i = 0; i < 14; i++) {
      const [x, y] = [82 + i * 5.4, 64 + (i % 3) * 3 - ((i + frame) % 5 === 0 ? 1 : 0)];
      c.rect(x, y, 4, 6, [C.red[2], C.teal[2], C.blue[2], C.linen[1], C.green[2]][i % 5]).rect(x + 1, y - 3, 2, 3, i % 2 ? C.linen[2] : C.brown[2]);
    }
    const tree = new Canvas(156, 74);
    tree.rect(0, 0, 13, 74, bark[2]).rect(3, 0, 3, 74, bark[4]).rect(10, 0, 3, 74, bark[0]);
    tree.poly([[8, 58], [80, 63], [80, 69], [8, 74]], bark[2]).line(8, 58, 80, 63, bark[4]).line(10, 72, 80, 69, bark[0]);
    c.draw(tree.outline(), 0, 0);
    portrait(c, 44, 42, { ...looks.man, robe: C.purple, scarf: C.teal }, { blink: frame === 2, hand: [20, -8] });
    clump(c, 12, 8, 22, 12, 31);
    clump(c, 60, 4, 34, 7, 32);
    clump(c, 80, 26 + (frame % 2), 9, 12, 33);
  }),
);
