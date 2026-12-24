import { animals, beast, bird } from './animals.ts';
import { C, Canvas, randomFrom, saveCard, saveSheet } from './canvas.ts';
import { looks, person, personFrames } from './people.ts';
import { cardFramesOf, portrait } from './portrait.ts';
import { bush, cloud, ground, hills, house, palm, rock, sky, tree } from './scenery.ts';

const ART = 'src/missions/lost-sheep/art';
const grass = ['#4C7A2A', '#6B9A34', '#8DB944', '#A9CE5C', '#CBE384'];

{
  const c = new Canvas(1440, 270);
  sky(c, 100, C.sky, 6);
  for (let i = 0; i < 9; i++) cloud(c, 60 + i * 158, 18 + (i % 3) * 12, 36 + (i % 4) * 8);
  hills(c, 96, 40, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 11, 120);
  hills(c, 108, 26, ['#5E9040', '#7CAB4E', '#9CC563'], 14, 130);
  ground(c, 106, 270, grass, 9, 0.045);
  const random = randomFrom(5);
  for (let i = 0; i < 420; i++) {
    const [x, y] = [random() * 1440, 116 + random() * 150];
    c.rect(x, y - 3, 1, 3, grass[1]).rect(x + 2, y - 4, 1, 4, grass[0]).rect(x + 4, y - 2, 1, 2, grass[1]);
    if (i % 9 === 0) c.rect(x + 2, y - 5, 2, 2, ['#FFFFFF', '#F6CF55', '#E8705A'][i % 3]);
  }
  for (let i = 0; i < 26; i++) tree(c, 180 + i * 50 + random() * 20, 118, 18 + random() * 14, i);
  // A stony middle part, then a dry slope at the right.
  for (let i = 0; i < 26; i++) rock(c, 520 + random() * 860, 122 + random() * 20, 10 + random() * 12, 6 + random() * 6, i);
  house(c, 30, 122, 78, 58, 4);
  house(c, 118, 114, 44, 34, 5);
  palm(c, 18, 130, 66, 1);
  bush(c, 176, 122, 26, 3);
  c.save(`${ART}/hills.png`);
}

const surprise = (paint: (c: Canvas) => void) => {
  const c = new Canvas(20, 16);
  paint(c);
  return c;
};
saveSheet(ART, 'surprise', [
  surprise((c) => c.draw(bird(2), 0, 0)),
  surprise((c) => {
    c.line(3, 11, 9, 10, C.olive[2], 2).line(9, 10, 14, 7, C.olive[2], 3).ellipse(15, 7, 2.4, 1.8, C.olive[3]).line(1, 13, 3, 11, C.olive[1]);
    c.rect(6, 12, 1, 2, C.olive[1]).rect(11, 11, 1, 2, C.olive[1]).px(16, 6, C.line).rect(8, 9, 4, 1, C.olive[3]);
    c.outline();
  }),
  surprise((c) => {
    for (const [x, y, color] of [[5, 5, '#E8705A'], [10, 3, '#F6CF55'], [15, 6, '#FFFFFF']] as const) {
      c.line(x, y, 10, 14, C.green[2]).rect(x - 1, y - 2, 3, 5, color).rect(x - 2, y - 1, 5, 3, color).px(x, y, C.gold[1]);
    }
    c.outline();
  }),
  surprise((c) => {
    c.ellipse(10, 10, 6, 4, C.stone[2]).ellipse(10, 9, 5, 3, C.olive[2]).rect(7, 7, 2, 2, C.olive[3]).rect(11, 8, 2, 2, C.olive[1]).ellipse(17, 10, 1.6, 1.6, C.olive[3]).px(17, 9, C.line);
    c.outline();
  }),
]);

// The shepherd with the sheep on his shoulders.
saveSheet(
  ART,
  'carrier',
  personFrames(looks.shepherd).map((frame, i) => {
    const c = new Canvas(36, 44);
    const bob = i === 1 || i === 3 || i === 5 ? 1 : 0;
    c.draw(frame, 6, 10);
    const sheep = beast(animals.sheep, 0);
    // Only the upper part of the sheep: it lies across the shoulders, below the head.
    const lying = new Canvas(24, 11);
    lying.draw(sheep, 0, -4);
    c.draw(lying.outline(), 8, 22 + bob);
    const head = new Canvas(24, 15 + bob);
    head.draw(frame, 0, 0);
    c.draw(head, 6, 10);
    return c;
  }),
);

{
  const c = new Canvas(14, 7);
  c.rect(1, 2, 2, 2, grass[0]).rect(4, 1, 2, 2, grass[0]).rect(8, 4, 2, 2, grass[0]).rect(11, 3, 2, 2, grass[0]);
  c.save(`${ART}/tracks.png`);
}

saveCard(
  'lost-sheep',
  cardFramesOf((c, frame) => {
    sky(c, 34, C.sky, 3);
    cloud(c, 12 + frame, 14, 26);
    cloud(c, 112 + frame, 10, 30);
    hills(c, 36, 16, ['#8E8FC4', '#A9A6D2', '#C4BEE0'], 4, 50);
    hills(c, 46, 14, ['#5E9040', '#7CAB4E', '#9CC563'], 8, 60);
    ground(c, 44, 74, grass, 3, 0.07);
    house(c, 120, 48, 24, 17, 3);
    c.draw(person({ ...looks.woman, child: true }, { bob: 0, front: [2, 0], back: [-3, 0], hand: frame % 2 ? [4, -7] : [6, -5], bend: 0 }), 104, 18);
    bush(c, 12, 60, 22, 2);
    rock(c, 34, 66, 20, 11, 4);
    portrait(c, 74, 32, { ...looks.shepherd, scarf: C.teal }, {
      blink: frame === 3,
      hand: [-15, 1],
      otherHand: [19, 1],
      shoulders: (p, x, y) => {
        const wool = new Canvas(p.w, p.h);
        wool.ellipse(x, y + 1, 21, 7, C.linen[2]);
        for (let i = -20; i < 20; i += 5) wool.ellipse(x + i + 2, y - 4 + Math.abs(i) * 0.12, 3, 2.5, C.linen[3]).ellipse(x + i + 2, y + 5 - Math.abs(i) * 0.1, 3, 2, C.linen[1]);
        wool.ellipse(x + 25, y - 1, 6, 4.5, '#7E6458').rect(x + 27, y + 1, 5, 2, '#5C4640').rect(x + 25, y - 2, 2, 2, C.line).px(x + 25, y - 2, '#FFFFFF');
        wool.ellipse(x + 20, y - 5, 3, 2, C.linen[3]).line(x + 21, y + 1, x + 19, y + 4, '#5C4640', 2);
        for (const dx of [-16, 15]) wool.line(x + dx, y + 5, x + dx + 1, y + 13, '#5C4640', 2);
        p.draw(wool.outline(), 0, 0);
      },
    });
  }),
);
