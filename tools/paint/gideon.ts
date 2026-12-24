import { C, Canvas } from './canvas.ts';
import { bush, cloud, ground, hills, palm, reeds, rock, sky, tree, water } from './scenery.ts';

const ART = 'src/missions/gideon/art';
const grass = ['#4C7A2A', '#6B9A34', '#8DB944', '#A9CE5C', '#CBE384'];

{
  const c = new Canvas(480, 270);
  sky(c, 74, C.sky, 8);
  cloud(c, 60, 24, 46);
  cloud(c, 370, 18, 54);
  hills(c, 72, 34, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 21, 100);
  hills(c, 84, 22, ['#B88A5A', '#D9AE78', '#EBCB9C'], 13, 110);
  ground(c, 82, 200, grass, 7, 0.045);
  for (let i = 0; i < 10; i++) tree(c, 14 + i * 50, 92, 18 + (i % 4) * 4, i + 3);
  water(c, 196, 270, 5);
  for (let x = 0; x < 480; x += 2) {
    const edge = 196 + Math.round(Math.sin(x * 0.05) * 2 + Math.sin(x * 0.13));
    c.rect(x, 190, 2, edge - 190, C.stone[3]).rect(x, edge, 2, 2, C.stone[2]).rect(x, edge + 2, 2, 1, C.sky[3]);
  }
  for (const [x, y, s] of [[20, 200, 24], [90, 202, 14], [398, 201, 20], [456, 202, 26]]) rock(c, x, y, s, s * 0.6, x);
  reeds(c, 40, 74, 204, 30, 3);
  reeds(c, 420, 442, 206, 28, 5);
  palm(c, 466, 150, 66, 1);
  bush(c, 8, 130, 30, 4);
  c.save(`${ART}/spring.png`);
}
