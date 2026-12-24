import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { personFrames, type Look } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, house, palm, sky, stones, water } from './scenery.ts';

const ART = 'src/missions/joseph/art';
const sand = ['#B07E48', '#CC9A5C', '#E0B678', '#EED09A', '#F8E4BC'];
const mud = ['#7A4E30', '#A06C42', '#BE8A58', '#D6A874', '#EAC698'];
const joseph: Look = { robe: C.linen, hair: C.night, belt: C.gold, cloak: C.gold };

/** What is stored: every kind has its own colour and its own picture. */
const goods: [string[], (c: Canvas) => void][] = [
  [['#8A5A2A', '#C08A4A', '#DCAE6C', '#F2D29A'], (c) => c.ellipse(9, 11, 5, 5, '#F6E0B4').rect(7, 3, 5, 3, '#F6E0B4').rect(6, 6, 7, 1, '#A8622E').rect(6, 10, 2, 4, '#FFF4D8')],
  [['#7A2E22', '#B4502E', '#D4784A', '#F0A878'], (c) => c.ellipse(9, 11, 4, 5, '#7A2E22').ellipse(9, 11, 3, 4, '#F0A878').rect(7, 3, 5, 3, '#F0A878').rect(6, 3, 7, 1, '#7A2E22')],
  [['#2A5A30', '#4A8A42', '#6CB052', '#A4D878'], (c) => c.ellipse(9, 7, 5, 3, '#F6CF55').ellipse(8, 6, 2, 1, '#FFF0A0').rect(4, 9, 11, 5, '#A8622E').rect(4, 9, 11, 1, '#F0C088').rect(6, 11, 7, 1, '#F0C088')],
  [['#5A3A1E', '#8E5E36', '#AD7C4A', '#D2A874'], (c) => c.rect(4, 4, 11, 11, '#D2A874').rect(5, 5, 9, 9, '#8E5E36').line(5, 13, 13, 5, '#D2A874', 2)],
  [['#1E3E78', '#3468B0', '#5490D4', '#94C4F0'], (c) => c.ellipse(9, 11, 5, 5, '#E4F0FA').rect(7, 3, 5, 3, '#E4F0FA').rect(6, 6, 7, 1, '#1E3E78').rect(5, 10, 9, 1, '#3468B0').rect(5, 13, 9, 1, '#3468B0')],
  [['#8A6410', '#D29A22', '#EEC03E', '#FBE48C'], (c) => { for (const x of [-3, 0, 3]) c.line(9, 15, 9 + x, 5, '#8A6410').ellipse(9 + x, 5, 1, 2, '#FFF6D0'); c.rect(6, 10, 7, 2, '#B4502E'); }],
  [['#4A2A5E', '#7A4A96', '#A070BC', '#D0A8E0'], (c) => c.ellipse(9, 11, 4, 4, '#4A2A5E').ellipse(9, 11, 3, 3, '#E8D0F0').rect(8, 3, 3, 5, '#E8D0F0').rect(6, 3, 7, 1, '#4A2A5E').rect(12, 6, 2, 4, '#E8D0F0')],
];
saveSheet(ART, 'goods', goods.map(([[line, tone, mid, light], draw]) => {
  const c = new Canvas(19, 19);
  c.rect(0, 0, 19, 19, line).rect(1, 1, 17, 17, tone).rect(1, 1, 17, 1, light).rect(1, 1, 1, 17, light).rect(2, 2, 15, 15, mid).rect(2, 16, 15, 1, tone);
  draw(c);
  return c;
}));

/** A round storehouse of mud bricks: open and empty, or full of grain. */
const granary = (full: boolean) => {
  const c = new Canvas(38, 48);
  for (let y = 0; y < 38; y++) {
    const wide = Math.round(17 * Math.sqrt(1 - ((38 - y) / 38) ** 2.6));
    if (y < 8) continue;
    c.rect(19 - wide, y + 8, wide * 2, 1, mud[2]).rect(19 - wide, y + 8, 4, 1, mud[4]).rect(19 + wide - 7, y + 8, 7, 1, mud[1]).rect(19 + wide - 3, y + 8, 3, 1, mud[0]);
    if (y % 5 === 0) for (let x = 19 - wide + (y % 2) * 4; x < 19 + wide; x += 8) c.rect(x, y + 8, 4, 1, mud[1]);
  }
  c.ellipse(19, 17, 9, 3, mud[0]).ellipse(19, 17, 7, 2, full ? C.barley[2] : '#2A1A16');
  if (full) c.ellipse(19, 14, 6, 4, C.barley[2]).ellipse(18, 12, 4, 2, C.barley[4]).px(15, 15, C.barley[0]).px(22, 14, C.barley[0]);
  c.rect(14, 32, 11, 14, mud[0]).rect(15, 33, 9, 13, full ? C.wood[2] : '#2A1A16');
  if (full) c.rect(15, 37, 9, 1, C.wood[0]).rect(15, 42, 9, 1, C.wood[0]).rect(21, 39, 2, 2, C.gold[2]);
  return c.outline();
};
saveSheet(ART, 'granary', [granary(false), granary(true)]);
saveSheet(ART, 'joseph', personFrames(joseph));
{
  const c = new Canvas(14, 12);
  c.ellipse(7, 7, 5, 4, '#E8CC94').rect(5, 1, 4, 3, '#E8CC94').rect(4, 3, 6, 1, '#A8622E').rect(4, 6, 2, 3, '#FFF4D8');
  c.outline().save(`${ART}/sack.png`);
}
{
  const c = new Canvas(480, 270);
  sky(c, 118, C.sky, 6);
  for (const [x, y, w] of [[30, 22, 54], [250, 12, 46], [390, 28, 66]]) cloud(c, x, y, w);
  hills(c, 116, 26, ['#D9A878', '#E8C08E', '#F5D9A8'], 11, 90);
  for (let i = 0; i < 5; i++) house(c, 326 + i * 32, 120, 28, 18 + (i % 3) * 6, i + 2, false, mud);
  for (const [x, h] of [[24, 50], [138, 58], [346, 60], [462, 52]]) palm(c, x, 124, h, x);
  // The Nile glitters behind the fields.
  const nile = new Canvas(480, 270);
  water(nile, 118, 130, 7, ['#1F6A86', '#2F8DA6', '#62B8C2', '#C9ECE4']);
  c.draw(nile, 0, 0);
  ground(c, 128, 270, sand, 5, 0.06);
  // Ripe grain on the left: the good years.
  const random = randomFrom(8);
  for (let y = 134; y < 172; y += 4) for (let x = 0; x < 164; x += 3) {
    const [top, lean] = [y - 9 - random() * 4, random() * 3 - 1];
    c.line(x, y, x + lean, top, C.barley[y % 3]).rect(x + lean, top - 2, 1, 4, C.barley[3 + (x % 2)]);
  }
  for (const [x, y, s] of [[8, 180, 20], [330, 134, 18], [470, 136, 22]]) bush(c, x, y, s, x);
  // The storehouse, cut open so that one can look inside. 164 to 316, 42 to 232.
  stones(c, 152, 34, 176, 204, 14, 7, 9, mud);
  c.rect(152, 34, 1, 204, C.line).rect(327, 34, 1, 204, C.line).rect(152, 237, 176, 1, C.line).rect(148, 30, 26, 6, mud[4]).rect(306, 30, 26, 6, mud[4]);
  c.rect(148, 35, 26, 1, mud[0]).rect(306, 35, 26, 1, mud[0]).rect(148, 29, 26, 1, C.line).rect(306, 29, 26, 1, C.line);
  c.rect(174, 34, 132, 8, null);
  c.rect(163, 41, 154, 192, C.line).rect(164, 34, 152, 198, '#2E211E');
  for (let x = 0; x < 8; x++) for (let y = 0; y < 10; y++) c.rect(165 + x * 19, 43 + y * 19, 17, 17, (x + y) % 2 ? '#382823' : '#34251F');
  c.save(`${ART}/store.png`);
}

saveCard('joseph', cardFramesOf((c, frame) => {
  sky(c, 46, C.sky, 8);
  cloud(c, 8 + frame, 6, 34);
  hills(c, 48, 12, ['#D9A878', '#E8C08E', '#F5D9A8'], 6, 62);
  palm(c, 66, 52, 34, 3);
  ground(c, 52, 74, sand, 3, 0.07);
  c.draw(granary(true), 74, 18);
  c.draw(granary(true), 116, 18);
  c.draw(granary(frame > 1), 95, 30);
  portrait(c, 34, 42, { robe: C.linen, hair: C.night, belt: C.gold, cloak: C.gold }, { blink: frame === 2, hand: [20, frame % 2 ? -7 : -8] });
}));
