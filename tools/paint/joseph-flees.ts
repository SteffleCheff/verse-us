import { C, Canvas, saveSheet } from './canvas.ts';
import { person } from './people.ts';

const ART = 'src/missions/joseph-flees/art';

/** Joseph from behind, as he runs into the picture. Lift: how high each foot is; low: how far he bends down. */
function behind(left: number, right: number, arms: number, low = 0, tilt = 0) {
  const c = new Canvas(24, 34);
  const [, r1, r2, r3] = C.linen;
  const top = 13 + low;
  c.rect(8, 24, 3, 7 - left, C.skin[1]).rect(13, 24, 3, 7 - right, C.skin[1]);
  c.rect(7, 30 - left, 4, 2, C.wood[2]).rect(13, 30 - right, 4, 2, C.wood[2]);
  c.poly([[7 + tilt, top], [17 + tilt, top], [18, 22 + low / 3], [18, 27], [6, 27], [6, 22 + low / 3]], r2);
  c.on([r2], (p) => p.rect(14, top, 5, 16, r1).rect(7 + tilt, top + 1, 2, 5, r3).rect(6, 21 + low / 3, 13, 2, C.wood[2]));
  // Bent arms that swing against each other.
  c.rect(4 + tilt, top + 1, 3, 6, r3).rect(3 + tilt, top + 6 - arms, 3, 3, C.skin[2]);
  c.rect(17 + tilt, top + 1, 3, 6, r1).rect(18 + tilt, top + 6 + arms, 3, 3, C.skin[2]);
  c.rect(10 + tilt, top - 2, 4, 3, C.skin[1]);
  c.rect(8 + tilt, top - 11, 8, 9, C.night[1]).rect(7 + tilt, top - 9, 10, 6, C.night[1]).rect(9 + tilt, top - 11, 4, 1, C.night[3]);
  return c.outline();
}
// 0-3 run, 4 jump, 5 duck, 6 stumble, 7 stand.
saveSheet(ART, 'joseph', [behind(5, 0, 3), behind(1, 1, 0), behind(0, 5, -3), behind(1, 1, 0), behind(6, 4, 4), behind(0, 0, 0, 9), behind(0, 3, 2, 4, 2), behind(0, 0, 0)]);

// Potiphar's wife holds the garment that Joseph has left.
saveSheet(
  ART,
  'wife',
  [0, 1].map((frame) => {
    const c = new Canvas(44, 34);
    const [, t1, t2, t3] = C.teal;
    const y = 14 + frame;
    c.poly([[17, y], [38, y - 1], [40, y + 5], [36, y + 14], [27, y + 11], [20, y + 6]], t2);
    c.on([t2], (p) => p.line(20, y + 1, 37, y + 1, t3).line(24, y + 3, 28, y + 11, t1).line(31, y + 3, 34, y + 13, t1));
    c.outline();
    return c.draw(person({ robe: C.purple, hair: C.night, belt: C.gold }, { bob: frame, front: [2, 0], back: [-3, 0], hand: [6, 1], bend: 0 }), 0, 0);
  }),
);
