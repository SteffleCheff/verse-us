import { C, Canvas, saveSheet } from './canvas.ts';

/** Two snails, one behind the other. They stretch and pull themselves together. */
const snails = (long: number) => {
  const c = new Canvas(36, 12);
  for (const x of [1, 19]) {
    c.rect(x + 1, 8, 11 + long, 2, C.barley[3]).rect(x + 10 + long, 5, 2, 4, C.barley[3]).px(x + 10 + long, 3, C.barley[2]).px(x + 12 + long, 3, C.barley[2]);
    c.ellipse(x + 5, 6, 3.5, 3.5, x < 9 ? C.wood[3] : C.red[2]).rect(x + 4, 5, 2, 2, x < 9 ? C.wood[1] : C.red[1]);
  }
  return c.outline();
};
saveSheet('src/extras/surprises/art', 'snails', [snails(0), snails(1)]);
