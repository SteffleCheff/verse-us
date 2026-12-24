import { bird } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, person } from './people.ts';
import { cardFramesOf } from './portrait.ts';
import { bush, cloud, ground, hills, palm, reeds, sky, water } from './scenery.ts';

const ART = 'src/missions/moses/art';
const nile = ['#1F6A86', '#2F8DA6', '#62B8C2', '#C9ECE4'];
const mud = ['#7A5A34', '#96733F', '#B08C4F', '#C9A768', '#DDC48C'];
const grass = ['#4E7A2E', '#6E9A3C', '#8FB84C', '#ABCB62', '#CFE08E'];

{
  const c = new Canvas(480, 270);
  sky(c, 72, ['#57B9F2', '#ABD0F9', '#F8DFB4', '#FBEFC9'], 4);
  cloud(c, 80, 20, 44, '#FFFFFF', '#F8DFB4');
  cloud(c, 350, 14, 60, '#FFFFFF', '#F8DFB4');
  hills(c, 70, 20, ['#D9A878', '#E8C08E', '#F5D9A8'], 17, 90);
  // The path where people go by, then the green bank, then the river.
  ground(c, 74, 128, mud, 6, 0.06, 3);
  for (const [x, h] of [[20, 52], [104, 40], [236, 46], [330, 38], [452, 54]]) palm(c, x, 82, h, x);
  for (const [x, y, s] of [[60, 86, 20], [170, 84, 18], [290, 86, 22], [400, 84, 20]]) bush(c, x, y, s, x);
  ground(c, 126, 212, grass, 8, 0.06);
  c.rect(0, 126, 480, 1, grass[0]);
  const wet = new Canvas(480, 270);
  water(wet, 190, 270, 5, nile);
  for (let x = 0; x < 480; x++) {
    const edge = Math.round(203 + Math.sin(x / 31) * 3 + Math.sin(x / 11) * 1.5);
    c.rect(x, edge - 5, 1, 5, mud[1]).rect(x, edge - 5, 1, 1, mud[3]);
    for (let y = edge; y < 270; y++) c.px(x, y, y === edge ? nile[3] : wet.get(x, y));
  }
  const random = randomFrom(6);
  for (let i = 0; i < 40; i++) c.rect(random() * 480, 132 + random() * 60, 2, 2, ['#FFFFFF', '#F6CF55', '#A07BC4'][i % 3]);
  c.save(`${ART}/bank.png`);
}
/** Reeds that hide the sister, in two frames that sway. */
saveSheet(
  ART,
  'reeds',
  [-1, 1].map((sway) => {
    const c = new Canvas(56, 62);
    reeds(c, 6, 50, 61, 52, 3, sway * 1.5);
    reeds(c, 10, 46, 61, 34, 9, -sway);
    return c.rect(4, 58, 48, 4, C.green[1]);
  }),
);
saveSheet(
  ART,
  'front-reeds',
  [-1, 1].map((sway) => {
    const c = new Canvas(110, 40);
    reeds(c, 2, 34, 39, 38, 5, sway);
    reeds(c, 76, 108, 39, 38, 8, sway);
    reeds(c, 30, 80, 39, 12, 12, sway);
    return c;
  }),
);

/** The basket with pitch outside and light cloth inside; the baby is calm, then it cries. */
function basket(c: Canvas, x: number, y: number, size: number, mood: 'calm' | 'blink' | 'crying') {
  const s = size;
  c.ellipse(x, y, 17 * s, 9 * s, '#2A1C14');
  c.ellipse(x, y - 3 * s, 16 * s, 6 * s, '#5A3E22').ellipse(x, y - 3 * s, 13.5 * s, 4.4 * s, C.linen[2]);
  for (let i = -3; i <= 3; i++) c.line(x + i * 4.6 * s, y + 2 * s, x + i * 4 * s, y + 7 * s, '#4A3420', Math.max(1, s - 1));
  c.rect(x - 14 * s, y + 2 * s, 28 * s, Math.max(1, s * 0.5), '#6E4E2C').rect(x - 12 * s, y + 5 * s, 24 * s, Math.max(1, s * 0.5), '#6E4E2C');
  c.ellipse(x + 3 * s, y - 3 * s, 8 * s, 3.6 * s, C.linen[3]).ellipse(x - 7 * s, y - 5 * s, 4.4 * s, 4 * s, C.skin[2]).ellipse(x - 7 * s, y - 8 * s, 3.4 * s, 1.4 * s, C.wood[0]);
  if (s < 2) {
    c.px(x - 9, y - 5, C.line).px(x - 6, y - 5, C.line);
    if (mood === 'crying') c.rect(x - 8, y - 3, 2, 2, '#8C1F1C');
    return;
  }
  const eye = mood === 'calm' ? 2 : 1;
  c.rect(x - 9.4 * s, y - 5 * s, 2, eye, C.line).rect(x - 5.6 * s, y - 5 * s, 2, eye, C.line).rect(x - 8 * s, y - 2.5 * s, 4, 1, C.skin[0]).px(x - 8 * s - 1, y - 3 * s, C.skin[0]).px(x - 8 * s + 4, y - 3 * s, C.skin[0]).rect(x - 10.4 * s, y - 3.8 * s, 2, 1, '#E8705A').rect(x - 4.4 * s, y - 3.8 * s, 2, 1, '#E8705A');
}
saveSheet(ART, 'basket', (['calm', 'crying'] as const).map((mood) => {
  const c = new Canvas(38, 24);
  basket(c, 18, 13, 1, mood);
  return c.outline();
}));
{
  // An open eye: a hidden sister can look at the basket from here.
  const c = new Canvas(20, 14);
  c.ellipse(9.5, 6.5, 8, 4.5, '#FFFFFF').ellipse(9.5, 6.5, 3.4, 3.4, '#85522A').ellipse(9.5, 6.5, 1.6, 1.6, C.line).px(8, 5, '#FFFFFF').outline().save(`${ART}/eye.png`);
}

saveCard(
  'moses',
  cardFramesOf((c, frame) => {
    const sway = [0, 1, 0, -1][frame];
    sky(c, 26, ['#57B9F2', '#ABD0F9', '#F8DFB4', '#FBEFC9'], 4);
    ground(c, 24, 46, grass, 3, 0.08);
    palm(c, 140, 30, 24);
    palm(c, 12, 28, 20);
    // The sister at a distance, half hidden.
    c.draw(person(looks.sister, { bob: frame === 1 ? 1 : 0, front: [2, 0], back: [-3, 0], hand: [6, 2], bend: 0, blink: frame === 2 }), 26, 14);
    const back = new Canvas(156, 74);
    reeds(back, 14, 34, 50, 26, 4, sway);
    reeds(back, 48, 62, 50, 22, 6, sway);
    reeds(back, 104, 154, 52, 34, 9, sway);
    c.draw(back, 0, 0);
    const wet = new Canvas(156, 74);
    water(wet, 46, 74, 5, nile, frame);
    c.draw(wet, 0, 0);
    for (let x = 0; x < 156; x++) c.rect(x, 45 + Math.sin(x / 9), 1, 2, mud[1]);
    const b = new Canvas(156, 74);
    basket(b, 86, 52, 2, frame === 3 ? 'blink' : 'calm');
    c.draw(b.outline(), 0, 0);
    for (let i = 0; i < 9; i++) c.rect(50 + i * 8, 69 + (i % 2), 6, 1, i % 2 ? nile[3] : '#FFFFFF');
    const front = new Canvas(156, 74);
    reeds(front, 0, 30, 76, 44, 2, sway);
    reeds(front, 130, 156, 76, 50, 7, sway);
    reeds(front, 30, 48, 76, 20, 12, sway);
    c.draw(front, 0, 0);
    c.draw(bird(frame % 3), 104 - frame * 2, 4);
  }),
);
