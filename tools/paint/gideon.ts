import { C, Canvas, saveCard } from './canvas.ts';
import { looks, person } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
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

saveCard(
  'gideon',
  cardFramesOf((c, frame) => {
    sky(c, 30, C.sky, 5);
    cloud(c, 104 + frame, 11, 30);
    hills(c, 32, 14, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 9, 50);
    ground(c, 30, 62, grass, 4, 0.07);
    for (let i = 0; i < 4; i++) tree(c, 88 + i * 20, 36, 14 + (i % 2) * 4, i);
    (['harvester2', 'man'] as const).forEach((name, i) => c.draw(person(looks[name], { bob: 0, front: [2, 0], back: [-3, 0], hand: [2, 8], bend: 0, blink: frame === i }), 76 + i * 17, 14));
    water(c, 56, 74, 7, C.sky, frame * 3);
    c.rect(0, 54, 156, 2, C.stone[3]);
    // One kneels right down, the other brings the water to his mouth and looks up.
    const kneeling = person({ ...looks.man, robe: C.red, scarf: C.linen }, { bob: 7, front: [6, 0], back: [-6, 0], hand: [6, frame % 2 ? 6 : 5], bend: 5 });
    c.draw(kneeling, 118, 28);
    portrait(c, 44, 34, looks.gideon, { hand: frame % 2 ? [13, -11] : [14, -9], blink: frame === 2, hold: (p, x, y) => p.rect(x - 1, y - 5, 5, 2, C.sky[2]).px(x + 1, y + 5, C.sky[3]) });
    water(c, 68, 74, 9, C.sky, frame * 3);
  }),
);
