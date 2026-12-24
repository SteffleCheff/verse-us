import { C, Canvas, randomFrom, saveSheet } from './canvas.ts';
import { personFrames, type Look } from './people.ts';
import { bush, cloud, ground, hills, house, palm, rock, sky, water } from './scenery.ts';

const ART = 'src/missions/joseph/art';
const sand = ['#B07E48', '#CC9A5C', '#E0B678', '#EED09A', '#F8E4BC'];
const mud = ['#7A4E30', '#A06C42', '#BE8A58', '#D6A874', '#EAC698'];
const joseph: Look = { robe: C.linen, hair: C.night, belt: C.gold, cloak: C.gold };

saveSheet(ART, 'joseph', personFrames(joseph));
{
  const c = new Canvas(14, 12);
  c.ellipse(7, 7, 5, 4, '#E8CC94').rect(5, 1, 4, 3, '#E8CC94').rect(4, 3, 6, 1, '#A8622E').rect(4, 6, 2, 3, '#FFF4D8');
  c.outline().save(`${ART}/sack.png`);
}
{
  // A bound sheaf of ripe grain.
  const c = new Canvas(20, 26);
  for (let i = 0; i < 7; i++) c.line(7 + i, 15, 2 + i * 2.6, 6, C.barley[1 + (i % 3)], 2).rect(1 + i * 2.6, 1 + (i % 2) * 2, 2, 6, C.barley[3 + (i % 2)]);
  c.poly([[7, 14], [13, 14], [17, 25], [3, 25]], C.barley[2]).line(8, 16, 6, 24, C.barley[4]).line(11, 16, 13, 24, C.barley[0]).rect(6, 13, 8, 3, C.barley[0]);
  c.outline().save(`${ART}/sheaf.png`);
}
{
  // What the families need: bread.
  const c = new Canvas(24, 21);
  c.rect(2, 0, 20, 16, '#FFFDF5').rect(0, 2, 24, 12, '#FFFDF5').poly([[8, 15], [15, 15], [11, 21]], '#FFFDF5');
  c.ellipse(11.5, 8, 7, 4, '#C07A38').ellipse(11, 7, 6, 3, '#E8AC5E').line(8, 5, 9, 8, '#FFE0A0').line(12, 5, 13, 8, '#FFE0A0');
  c.outline().save(`${ART}/bubble.png`);
}
saveSheet(ART, 'years', [true, false].map((good) => {
  // A full ear of grain and a thin one.
  const c = new Canvas(16, 20);
  const [stalk, ear] = good ? [C.barley[1], C.barley[4]] : ['#5A4038', '#A08672'];
  c.line(8, 19, 8, 6, stalk);
  for (let i = 0; i < (good ? 4 : 3); i++) for (const side of [-1, 1]) c.ellipse(8 + side * (good ? 3 : 2), 5 + i * 3, good ? 2 : 1, 1, ear);
  return c.ellipse(8, 2, 1, 2, ear).outline();
}));
{
  // The large granary, open in front so that everybody sees how much is left. Opening: 52 x 78 points.
  const c = new Canvas(100, 124);
  for (let y = 4; y < 122; y++) {
    const wide = Math.round(47 * Math.sqrt(1 - Math.max(0, (50 - y) / 48) ** 2.4));
    c.rect(50 - wide, y, wide * 2, 1, mud[2]).rect(50 - wide, y, 7, 1, mud[4]).rect(50 + wide - 14, y, 14, 1, mud[1]).rect(50 + wide - 5, y, 5, 1, mud[0]);
    if (y % 7 === 0) for (let x = 50 - wide + (y % 2) * 6; x < 44 + wide; x += 12) c.rect(x, y, 6, 1, mud[1]);
  }
  c.rect(20, 34, 60, 86, C.wood[0]).rect(21, 35, 58, 2, C.wood[3]).rect(21, 35, 2, 84, C.wood[2]).rect(77, 35, 2, 84, C.wood[1]);
  c.rect(24, 37, 52, 78, null).rect(20, 115, 60, 5, C.wood[2]).rect(20, 115, 60, 1, C.wood[4]);
  c.outline();
  c.save(`${ART}/granary.png`);
}

/** The same land in the good years and in the famine. */
function land(good: boolean) {
  const c = new Canvas(480, 270);
  sky(c, 118, good ? C.sky : ['#C98A5A', '#DDA66E', '#ECC48C', '#F6DDB0'], good ? 6 : 0);
  if (good) for (const [x, y, w] of [[30, 22, 54], [250, 58, 46], [390, 60, 56]]) cloud(c, x, y, w);
  else c.ellipse(96, 72, 17, 17, '#FFF3CF').ellipse(96, 72, 14, 14, '#FFFFFF');
  hills(c, 116, 26, good ? ['#D9A878', '#E8C08E', '#F5D9A8'] : ['#B98058', '#CB946A', '#DDAA7C'], 11, 90);
  for (let i = 0; i < 6; i++) house(c, 214 + i * 24, 120, 21, 14 + (i % 3) * 5, i + 2, false, mud);
  for (const [x, h] of [[24, 50], [138, 58], [196, 46], [470, 56]]) palm(c, x, 124, h, x);
  const river = new Canvas(480, 270);
  water(river, 118, 130, 7, ['#1F6A86', '#2F8DA6', '#62B8C2', '#C9ECE4']);
  c.draw(river, 0, 0);
  if (!good) c.rect(0, 118, 480, 4, sand[1]).rect(0, 122, 480, 1, sand[0]);
  ground(c, 128, 270, good ? sand : ['#8E6040', '#A87650', '#BC8C62', '#CDA078', '#DDB690'], 5, 0.06);
  const random = randomFrom(8);
  for (let y = 136; y < 164; y += 4) for (let x = 0; x < 330; x += 3) {
    const [top, lean] = [y - 9 - random() * 4, random() * 3 - 1];
    if (good) c.line(x, y, x + lean, top, C.barley[y % 3]).rect(x + lean, top - 2, 1, 4, C.barley[3 + (x % 2)]);
    else if (random() < 0.16) c.line(x, y, x + lean * 3, y - 3 - random() * 3, '#7A5238');
  }
  // Dry earth breaks open.
  if (!good) for (let i = 0; i < 46; i++) {
    let [x, y] = [random() * 480, 170 + random() * 96];
    for (let n = 0; n < 5; n++) {
      const [nx, ny] = [x + 4 + random() * 7, y + random() * 8 - 4];
      c.line(x, y, nx, ny, '#7A5238');
      [x, y] = [nx, ny];
    }
  }
  if (good) for (const [x, y, s] of [[8, 180, 20], [470, 136, 22]]) bush(c, x, y, s, x);
  for (const [x, y, w] of [[340, 172, 12], [462, 214, 16], [20, 250, 14]]) rock(c, x, y, w, 7, x);
  return c;
}
land(true).save(`${ART}/field.png`);
land(false).save(`${ART}/dry.png`);
