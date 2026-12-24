import { animals, beast } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, person } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, sky, tree } from './scenery.ts';

const ART = 'src/missions/elia/art';
const storm = ['#1D2440', '#2E3A5E', '#46557E', '#6C7C9E'];
const mud = ['#3E2A1E', '#5E4230', '#7C5A40', '#96714F', '#B08B64'];
const wet = ['#0F2C1C', '#1C4426', '#2F6432', '#4C8340', '#7AA656'];

{
  const c = new Canvas(480, 270);
  sky(c, 150, storm, 4);
  for (let i = 0; i < 8; i++) cloud(c, i * 64 - 10, 26 + (i % 3) * 16, 64 + (i % 2) * 20, '#56648C', '#3A4870');
  hills(c, 146, 46, ['#26304E', '#34406A', '#445280'], 7, 200);
  c.save(`${ART}/sky.png`);
}
{
  // A strip that repeats: the left and right edge must fit together.
  const clean = new Canvas(480, 90);
  for (let i = 0; i < 9; i++) (i % 3 === 2 ? bush : tree)(clean, 26 + i * 53, 78, 26 + ((i * 7) % 12), i, wet);
  const grass = new Canvas(480, 90);
  ground(grass, 74, 90, wet, 4, 0.08);
  clean.draw(grass, 0, 0);
  clean.save(`${ART}/trees.png`);
}
{
  const c = new Canvas(480, 70);
  ground(c, 0, 70, mud, 6, 0.06);
  const random = randomFrom(3);
  for (let i = 0; i < 40; i++) c.rect(random() * 470, random() * 66, 6 + random() * 14, 1, '#8FA6C8');
  c.rect(0, 0, 480, 2, mud[4]);
  c.save(`${ART}/road.png`);
}
{
  const c = new Canvas(44, 12);
  c.ellipse(22, 6, 20, 4, '#1B3E78').ellipse(22, 6, 18, 3, '#3F78B8').rect(10, 4, 12, 1, '#ABD0F9').rect(24, 7, 9, 1, '#ABD0F9').rect(17, 8, 6, 1, '#6CA6DC');
  c.save(`${ART}/puddle.png`);
}
{
  // A low branch hangs over the road.
  const c = new Canvas(64, 120);
  c.line(60, 0, 52, 70, C.wood[1], 5).line(52, 70, 12, 82, C.wood[1], 4).line(52, 68, 14, 80, C.wood[3], 1);
  for (let i = 0; i < 7; i++) bush(c, 12 + i * 7, 96 - i * 2.4, 13, i + 2, wet);
  c.save(`${ART}/branch.png`);
}
// Ahab's chariot, seen from the side, behind one horse.
saveSheet(
  ART,
  'chariot',
  [0, 1, 2, 3].map((frame) => {
    const c = new Canvas(96, 56);
    const bob = frame % 2;
    const king = person({ robe: C.purple, hair: C.night, beard: C.night, belt: C.gold, cloak: C.red }, { bob: 0, front: [2, 0], back: [-3, 0], hand: [6, 4], bend: 0 });
    c.draw(king, 6, 3 + bob);
    c.rect(11, 2 + bob, 9, 2, C.gold[2]).rect(11, 1 + bob, 1, 2, C.gold[3]).rect(15, 0 + bob, 1, 3, C.gold[3]).rect(19, 1 + bob, 1, 2, C.gold[3]);
    const box = new Canvas(96, 56);
    box.poly([[2, 26], [28, 22], [33, 42], [4, 42]], C.red[2]);
    box.on([C.red[2]], (p) => p.rect(0, 37, 40, 6, C.red[1]).line(3, 27, 28, 23, C.gold[2], 2).line(4, 40, 33, 40, C.gold[1], 2).rect(14, 29, 5, 6, C.gold[2]));
    box.line(32, 40, 52, 34, C.wood[2], 2);
    c.draw(box.outline(), 0, bob);
    const wheel = new Canvas(96, 56);
    wheel.ellipse(17, 43, 10, 10, C.wood[1]).ellipse(17, 43, 8, 8, C.wood[3]).ellipse(17, 43, 6.5, 6.5, mud[1]);
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3 + frame * 0.26;
      wheel.line(17 - Math.cos(a) * 7, 43 - Math.sin(a) * 7, 17 + Math.cos(a) * 7, 43 + Math.sin(a) * 7, C.wood[3], 1);
    }
    c.draw(wheel.ellipse(17, 43, 2, 2, C.gold[2]).outline(), 0, 0);
    c.draw(beast(animals.horse, 2 + frame), 50, 20);
    return c;
  }),
);

saveCard(
  'elia',
  cardFramesOf((c, frame) => {
    sky(c, 50, storm, 3);
    for (let i = 0; i < 4; i++) cloud(c, i * 44 - 12, 9 + (i % 2) * 7, 46, '#6C7C9E', '#46557E');
    hills(c, 46, 16, ['#26304E', '#34406A', '#445280'], 4, 60);
    ground(c, 46, 74, mud, 5, 0.08);
    for (const [x, y] of [[20, 70], [126, 66], [142, 72]]) c.ellipse(x, y, 12, 2, '#3F78B8').rect(x - 6, y - 1, 7, 1, '#ABD0F9');
    const chariot = new Canvas(96, 56);
    const king = person({ robe: C.purple, hair: C.night, beard: C.night, belt: C.gold, cloak: C.red }, { bob: 0, front: [2, 0], back: [-3, 0], hand: [6, 4], bend: 0 });
    chariot.draw(king, 4, 4 + (frame % 2));
    chariot.poly([[2, 26], [25, 23], [29, 39], [4, 39]], C.red[2]).rect(3, 26, 23, 2, C.gold[2]).ellipse(14, 40, 7, 7, C.wood[1]).ellipse(14, 40, 5, 5, C.wood[3]).ellipse(14, 40, 1.5, 1.5, C.gold[2]);
    chariot.draw(beast(animals.horse, 2 + (frame % 4)), 28, 14);
    c.draw(chariot, 0, 13);
    portrait(c, 100, 33 + (frame % 2), { ...looks.elijah, hair: C.gray, beard: C.gray, robe: C.brown }, { hand: frame % 2 ? [17, 6] : [14, 10], otherHand: [-20, frame % 2 ? 12 : 8], smile: true });
    for (let i = 0; i < 44; i++) {
      const [x, y] = [(i * 37 + frame * 11) % 160, (i * 23 + frame * 19) % 76];
      c.line(x, y, x - 2, y + 5, i % 3 ? '#8FA6C8' : '#D3E4F8');
    }
  }),
);
