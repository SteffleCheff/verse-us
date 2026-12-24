import { C, Canvas, randomFrom } from './canvas.ts';
import { bush, cloud, ground, hills, palm, reeds, rock, sky, sun, tree } from './scenery.ts';

// The wide landscape of the group album: meadow, pond, dry land and the sea.
const grass = ['#4C7A2A', '#6B9A34', '#8DB944', '#A9CE5C', '#CBE384'];
const c = new Canvas(960, 270);
const random = randomFrom(21);
sky(c, 100, C.sky, 8);
sun(c, 60, 28, 11);
for (let i = 0; i < 9; i++) cloud(c, 110 + i * 100, 16 + (i % 3) * 13, 34 + (i % 4) * 8);
hills(c, 98, 42, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 17, 120);
hills(c, 110, 26, ['#5E9040', '#7CAB4E', '#9CC563'], 19, 130);
ground(c, 108, 270, grass, 12, 0.045);
for (let i = 0; i < 260; i++) {
  const [x, y] = [random() * 640, 118 + random() * 148];
  c.rect(x, y - 3, 1, 3, grass[1]).rect(x + 2, y - 4, 1, 4, grass[0]);
  if (i % 6 === 0) c.rect(x + 1, y - 5, 2, 2, ['#FFFFFF', '#F6CF55', '#E8705A'][i % 3]);
}
// The land gets drier to the right, then comes the beach.
for (let y = 108; y < 270; y++) {
  const dry = 610 + Math.round(Math.sin(y / 11) * 9 + Math.sin(y / 5) * 4 + (y - 108) * 0.12);
  const beach = 850 - Math.round((y - 108) * 0.3) + Math.round(Math.sin(y / 9) * 4);
  c.rect(dry, y, 960 - dry, 1, '#E3BE83');
  c.rect(beach, y, 960 - beach, 1, '#F4DDA6');
  c.rect(beach + 34, y, 3, 1, '#FFFFFF').rect(beach + 37, y, 960, 1, '#2F7FC4');
  for (let i = 0; i < 5; i++) c.rect(dry + random() * (beach - dry), y, 3 + random() * 6, 1, random() < 0.5 ? '#CFA468' : '#F0D29A');
  for (let i = 0; i < 2; i++) c.rect(beach + 42 + random() * 120, y, 4 + random() * 8, 1, random() < 0.5 ? '#57B9F2' : '#1C5BA8');
}
// The pond with reeds.
for (let y = 196; y < 262; y++) {
  const half = Math.round(82 * Math.sqrt(1 - ((y - 229) / 33) ** 2) + Math.sin(y / 3) * 2);
  if (!(half > 0)) continue;
  c.rect(340 - half - 2, y, half * 2 + 4, 1, C.wood[2]).rect(340 - half, y, half * 2, 1, '#0C7DE5');
  for (let i = 0; i < 4; i++) c.rect(340 - half + random() * (half * 2 - 9), y, 4 + random() * 5, 1, random() < 0.6 ? '#57B9F2' : '#0149A9');
}
reeds(c, 262, 288, 214, 34, 4);
reeds(c, 396, 420, 218, 36, 6);
for (let i = 0; i < 17; i++) tree(c, 20 + i * 37 + random() * 14, 120, 18 + random() * 13, i + 3);
for (let i = 0; i < 5; i++) bush(c, 40 + i * 140, 126, 22, i + 9);
for (let i = 0; i < 9; i++) rock(c, 650 + random() * 180, 122 + random() * 20, 10 + random() * 12, 6 + random() * 5, i);
palm(c, 652, 134, 60, 2);
palm(c, 812, 136, 70, 5);
c.save('src/extras/album/art/land.png');
