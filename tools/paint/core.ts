import { animals, beastFrames, bird, fish, frog } from './animals.ts';
import { C, Canvas, saveSheet } from './canvas.ts';
import { looks, personFrames } from './people.ts';
import { barley, bush, cloud, ground, hills, house, palm, rock, sky, stones, sun, tree, water } from './scenery.ts';

const ART = 'src/core/art';

// The homepage background: the middle is quiet, because the big card covers it.
{
  const c = new Canvas(480, 270);
  sky(c, 130, C.sky);
  sun(c, 412, 26, 10);
  cloud(c, 20, 30, 50);
  cloud(c, 74, 18, 38);
  cloud(c, 338, 40, 36);
  cloud(c, 440, 36, 46);
  hills(c, 118, 42, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 5, 150);
  hills(c, 132, 34, ['#C98F68', '#E3B07F', '#F3CDA0'], 9, 170);
  const random = (i: number) => ((i * 7919) % 97) / 97;
  for (let i = 0; i < 26; i++) bush(c, i * 19 + random(i) * 9, 148, 13 + random(i + 3) * 9, i, C.green);
  ground(c, 146, 270, C.stone, 3, 0.05, 3);
  const river = new Canvas(480, 270);
  water(river, 158, 214, 4);
  for (let y = 158; y < 214; y++) {
    const left = 60 + Math.round(Math.sin(y * 0.09) * 9) * 2 - (y - 158);
    const right = 432 + Math.round(Math.sin(y * 0.07 + 2) * 8) * 2 + (y - 158) * 0.7;
    for (let x = Math.max(0, left); x < Math.min(480, right); x++) c.px(x, y, river.get(x, y));
    c.rect(left - 4, y, 4, 1, C.stone[2]).rect(right, y, 3, 1, C.stone[2]);
  }
  // A sandstone building on the left.
  stones(c, 14, 84, 58, 66, 11, 8, 2);
  stones(c, 24, 54, 40, 30, 10, 7, 6);
  stones(c, 56, 84, 16, 66, 8, 8, 8, [C.stone[0], C.stone[0], C.stone[1], C.stone[2], C.stone[2]]);
  for (const x of [22, 32, 42, 52, 62]) c.rect(x, 48, 6, 6, C.stone[3]).rect(x, 48, 6, 1, C.stone[4]);
  c.rect(10, 81, 66, 4, C.stone[4]).rect(10, 85, 66, 1, C.stone[1]);
  c.rect(32, 114, 13, 36, C.stone[0]).rect(30, 112, 17, 3, C.stone[4]);
  c.rect(31, 62, 6, 10, C.stone[0]).rect(44, 62, 6, 10, C.stone[0]);
  palm(c, 6, 176, 74, 1);
  palm(c, 452, 172, 62, 2);
  palm(c, 474, 190, 84, 1);
  for (const [x, y, s] of [[14, 196, 30], [44, 214, 26], [6, 236, 38], [470, 206, 30], [446, 226, 28], [474, 246, 40], [30, 262, 34], [440, 264, 34], [140, 268, 24], [350, 270, 26]]) bush(c, x, y, s, x + y);
  rock(c, 84, 240, 34, 18, 2);
  rock(c, 400, 246, 40, 20, 5);
  rock(c, 196, 262, 26, 12, 7);
  rock(c, 292, 266, 22, 10, 9);
  c.save(`${ART}/background.png`);
}

// Logo letters as block pixels, 7 x 9 points each, with bevel and thick outline.
const font: Record<string, string[]> = {
  V: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '.##.##.', '.#####.', '..###..'],
  e: ['.......', '.......', '.#####.', '##...##', '##...##', '#######', '##.....', '##...##', '.#####.'],
  r: ['......', '......', '##.###', '###..#', '##....', '##....', '##....', '##....', '##....'],
  s: ['.......', '.......', '.#####.', '##...##', '###....', '.#####.', '....###', '##...##', '.#####.'],
  U: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
};
function word(text: string, ramp: string[], block = 3) {
  const edge = block > 3 ? 2 : 1;
  const widths = [...text].map((letter) => font[letter][0].length * block + 4);
  const c = new Canvas(widths.reduce((a, b) => a + b, 0) + 6, 9 * block + 11);
  let x = 4;
  [...text].forEach((letter, k) => {
    font[letter].forEach((row, j) =>
      [...row].forEach((cell, i) => {
        if (cell !== '#') return;
        const px = x + i * block;
        const py = 3 + j * block;
        const above = font[letter][j - 1]?.[i] === '#';
        const below = font[letter][j + 1]?.[i] === '#';
        const left = row[i - 1] === '#';
        c.rect(px, py, block, block, j < 3 ? ramp[2] : j < 6 ? ramp[2] : ramp[1]);
        if (!above) c.rect(px, py, block, edge, ramp[3]);
        if (!left) c.rect(px, py, edge, block, ramp[3]);
        if (!below) c.rect(px, py + block, block, 2, ramp[0]);
        if ((i * 3 + j * 5 + k) % 11 === 0) c.px(px + 1, py + 1, ramp[3]);
      }),
    );
    x += widths[k];
  });
  return c.outline('#0B1B4D').outline('#0B1B4D').outline('#060D2B');
}
word('Verse', ['#0D5FA8', '#2FA5E8', '#57CDFF', '#C8F3FF']).save(`${ART}/logo-verse.png`);
word('Us', ['#8A4A0C', '#E09A22', '#F9CB45', '#FFF3B0']).save(`${ART}/logo-us.png`);

// The same letters larger, for the title: made of more points, not of larger ones.
word('Verse', ['#0D5FA8', '#2FA5E8', '#57CDFF', '#C8F3FF'], 5).save(`${ART}/logo-verse-large.png`);
word('Us', ['#8A4A0C', '#E09A22', '#F9CB45', '#FFF3B0'], 6).save(`${ART}/logo-us-large.png`);

// Stone banner behind the small logo.
{
  const c = new Canvas(236, 42);
  c.rect(12, 4, 212, 34, '#0B1B4D').rect(16, 7, 204, 28, '#102F7D').rect(16, 7, 204, 2, '#2FC4FF').rect(16, 33, 204, 2, '#2FC4FF');
  stones(c, 2, 2, 20, 38, 10, 9, 3);
  stones(c, 214, 2, 20, 38, 10, 9, 5);
  stones(c, 20, 0, 34, 6, 9, 6, 6);
  stones(c, 182, 0, 34, 6, 9, 6, 7);
  c.outline().save(`${ART}/banner.png`);
}

const star = (full: boolean, k = 1) => {
  const c = new Canvas(17 * k, 17 * k);
  const points = [...Array(10)].map((_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = (i % 2 ? 3.4 : 7.6) * k;
    return [8.5 * k + Math.cos(angle) * r, 9 * k + Math.sin(angle) * r] as [number, number];
  });
  const [a, b, d] = full ? [C.gold[2], C.gold[1], C.gold[3]] : ['#26407A', '#1B2F60', '#35569C'];
  c.poly(points, a).on([a], (p) => p.rect(9 * k, 9 * k, 9 * k, 9 * k, b).rect(5 * k, 6 * k, 3 * k, 2 * k, d).rect(8 * k, 2 * k, k, 4 * k, d));
  return c.outline(full ? C.line : '#060D2B');
};
saveSheet(ART, 'star', [star(true), star(false)]);
saveSheet(ART, 'star-big', [star(true, 2), star(false, 2)]);

// A small sheep that looks at you, for the difficulty sign.
new Canvas(15, 13).text(
  [
    '....www........', '..wwwwwwww.....', '.wwwwwwwwwwff..', '.wwwwwwwwwffff.', 'wwwwwwwwwffoff.', 'wwgwwwgwwwffff.',
    '.wwwwwwwwwwff..', '.wgwwwgwwwww...', '..wwwwwwwww....', '...f...f.......', '...f...f.......',
  ],
  { w: '#FBF9F2', g: '#C4A89B', f: '#5C4640', o: '#FFFFFF' },
  0,
  1,
).outline().save(`${ART}/sheep-sign.png`);

for (const [name, look] of Object.entries(looks)) saveSheet(`${ART}`, name, personFrames(look));
for (const [name, beast] of Object.entries(animals)) saveSheet(`${ART}`, name, beastFrames(beast));
saveSheet(ART, 'frog', [0, 1, 2].map((f) => frog(f)));
saveSheet(ART, 'frog-big', [0, 1, 2].map((f) => frog(f, 1.5)));
saveSheet(ART, 'bird', [0, 1, 2].map((f) => bird(f)));
saveSheet(ART, 'fish', [0, 1].map((f) => fish(f)));

// Things that stand around in several games.
const thing = (name: string, w: number, h: number, paint: (c: Canvas) => void) => {
  const c = new Canvas(w, h);
  paint(c);
  c.save(`${ART}/${name}.png`);
};
thing('tree', 60, 64, (c) => tree(c, 30, 62, 58, 3));
thing('bush', 44, 32, (c) => bush(c, 22, 31, 32, 4));
thing('bush-big', 56, 42, (c) => bush(c, 28, 41, 42, 4));
thing('palm', 60, 84, (c) => palm(c, 26, 82, 60, 1));
thing('rock', 34, 24, (c) => rock(c, 17, 22, 28, 18, 3));
thing('rock-big', 52, 34, (c) => rock(c, 26, 32, 44, 28, 3));
thing('house', 84, 66, (c) => house(c, 4, 64, 74, 56, 3));
thing('house-lit', 84, 66, (c) => house(c, 4, 64, 74, 56, 3, true));
thing('barley', 40, 30, (c) => barley(c, 2, 38, 30, 28, 5));
thing('jar', 18, 24, (c) => {
  c.ellipse(9, 14, 6, 7.5, C.wood[3]).rect(6, 3, 6, 5, C.wood[3]).rect(4, 2, 10, 2, C.wood[4]).rect(6, 20, 6, 2, C.wood[2]);
  c.on([C.wood[3]], (p) => p.rect(11, 6, 6, 16, C.wood[2]).rect(5, 10, 2, 6, C.wood[4]).rect(3, 13, 12, 1, C.wood[1]));
  c.outline();
});
