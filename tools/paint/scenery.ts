import { C, Canvas, randomFrom, type Color } from './canvas.ts';

/** Flat bands of sky, darker at the top. The edges between bands are broken into short bars. */
export function sky(c: Canvas, height: number, colors: string[] = C.sky, seed = 1) {
  const random = randomFrom(seed);
  const band = height / colors.length;
  for (let y = 0; y < height; y++) {
    const at = y / band;
    const low = Math.min(colors.length - 1, Math.floor(at));
    c.rect(0, y, c.w, 1, colors[low]);
    const near = at - low;
    if (near > 0.72 && low + 1 < colors.length)
      for (let x = 0; x < c.w; x += 4) if (random() < (near - 0.72) * 3) c.rect(x, y, 5 + random() * 9, 1, colors[low + 1]);
  }
}

export function cloud(c: Canvas, x: number, y: number, w: number, light = '#FFFFFF', shade = '#ABD0F9') {
  const h = Math.round(w / 5);
  c.rect(x, y, w, h * 0.6, light).rect(x + w * 0.15, y - h * 0.6, w * 0.3, h, light).rect(x + w * 0.35, y - h, w * 0.32, h * 1.4, light);
  c.rect(x - 3, y + h * 0.3, w + 8, h * 0.4, shade).rect(x + w * 0.5, y - h * 0.4, w * 0.16, h * 0.5, shade);
}

export function sun(c: Canvas, x: number, y: number, r = 9) {
  c.rect(x - r - 5, y - r - 5, 2 * r + 10, 2 * r + 10, '#8CC4F0').rect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4, '#FAE8A0');
  c.rect(x - r, y - r, 2 * r, 2 * r, '#FFF8D8').rect(x - r + 2, y - r + 2, 2 * r - 6, 2 * r - 6, '#FFFFFF');
}

/** A row of hills with a stepped edge, light on the left slopes. */
export function hills(c: Canvas, base: number, height: number, ramp: string[], seed: number, bottom = c.h) {
  const random = randomFrom(seed);
  const waves = [0, 1, 2].map((k) => ({ f: (0.012 + random() * 0.02) * (k + 1), p: random() * 7, a: height / (k + 1.6) }));
  const top = (x: number) => base - waves.reduce((sum, w) => sum + w.a * (0.5 + 0.5 * Math.sin(x * w.f + w.p)), 0);
  for (let x = 0; x < c.w; x++) {
    const step = Math.round(top(x - (x % 3)) / 2) * 2;
    const rising = top(x + 6) < top(x - 6);
    c.rect(x, step, 1, bottom - step, ramp[1]);
    c.rect(x, step, 1, 2, ramp[2]);
    if (rising) c.rect(x, step + 2, 1, 3 + ((x >> 2) % 3) * 2, ramp[2]);
    else c.rect(x, step + 4 + ((x >> 2) % 3) * 2, 1, 8, ramp[0]);
  }
}

/** Short bars in neighbouring tones: sand, grass, water, stubble. */
export function ground(c: Canvas, y0: number, y1: number, ramp: string[], seed: number, density = 0.05, base = 2) {
  const random = randomFrom(seed);
  c.rect(0, y0, c.w, y1 - y0, ramp[base]);
  const count = c.w * (y1 - y0) * density;
  for (let i = 0; i < count; i++) {
    const y = y0 + Math.floor(random() ** 0.8 * (y1 - y0));
    const deep = (y - y0) / (y1 - y0);
    const tone = random() < 0.5 ? base + 1 : base - 1;
    c.rect(random() * c.w, y, 2 + random() * (3 + deep * 7), 1, ramp[Math.max(0, Math.min(ramp.length - 1, tone))]);
  }
}

/** A cluster of leaves: dark mass, then blocks of lighter leaves on the upper left. */
export function leaves(c: Canvas, cx: number, cy: number, rx: number, ry: number, seed: number, ramp = C.green) {
  const random = randomFrom(seed);
  const blob = new Canvas(c.w, c.h);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    blob.ellipse(cx + Math.cos(a) * rx * 0.6, cy + Math.sin(a) * ry * 0.55, rx * 0.45, ry * 0.5, ramp[1]);
  }
  blob.ellipse(cx, cy, rx * 0.75, ry * 0.75, ramp[1]);
  blob.on([ramp[1]], (p) => {
    for (let i = 0; i < rx * ry * 0.5; i++) {
      const dx = random() * 2 - 1;
      const dy = random() * 2 - 1;
      const light = -dx * 0.5 - dy + random() * 0.7;
      const tone = light > 1 ? 4 : light > 0.45 ? 3 : light > -0.25 ? 2 : light < -0.95 ? 0 : 1;
      p.rect(cx + dx * rx, cy + dy * ry, 2 + random() * 2, 1 + random() * 1.6, ramp[tone]);
    }
  });
  c.draw(blob, 0, 0);
}

export function tree(c: Canvas, x: number, y: number, size: number, seed: number, ramp = C.green) {
  c.rect(x - size * 0.09, y - size * 0.55, Math.max(2, size * 0.18), size * 0.55, C.wood[1]);
  c.rect(x - size * 0.09, y - size * 0.5, Math.max(1, size * 0.07), size * 0.5, C.wood[3]);
  leaves(c, x, y - size * 0.72, size * 0.5, size * 0.33, seed, ramp);
}

export function bush(c: Canvas, x: number, y: number, size: number, seed: number, ramp = C.green) {
  leaves(c, x, y - size * 0.35, size * 0.62, size * 0.42, seed, ramp);
}

export function palm(c: Canvas, x: number, y: number, h: number, seed = 1) {
  for (let i = 0; i < h; i++) {
    const bend = Math.round(Math.sin((i / h) * 1.4) * h * 0.09);
    c.rect(x + bend - 2, y - i, 4, 1, i % 4 < 2 ? C.wood[2] : C.wood[1]).px(x + bend - 2, y - i, C.wood[3]);
  }
  const tx = x + Math.round(Math.sin(1.4) * h * 0.09);
  const ty = y - h;
  const reach = h * 0.42;
  for (let k = 0; k < 8; k++) {
    const side = k % 2 ? 1 : -1;
    const lift = [0.75, 0.35, -0.05, -0.45][k >> 1];
    for (let i = 0; i < reach; i++) {
      const f = i / reach;
      const px = tx + side * i;
      const py = ty - lift * i + f * f * reach * 0.7;
      c.rect(px, py, 2, 2 + (1 - f) * 2, C.green[k < 4 ? 3 : 2]);
      if ((i + seed) % 3 === 0) c.rect(px, py + 2, 1, 4 * (1 - f) + 2, C.green[1]);
    }
  }
  c.rect(tx - 2, ty + 1, 5, 3, C.wood[1]);
}

/** A wall of cut stones, each with a light upper and a dark lower edge. */
export function stones(c: Canvas, x: number, y: number, w: number, h: number, bw: number, bh: number, seed: number, ramp = C.stone) {
  const random = randomFrom(seed);
  const wall = new Canvas(Math.ceil(w), Math.ceil(h), ramp[2]);
  for (let j = 0, row = 0; j < h; j += bh, row++)
    for (let i = row % 2 ? -bw / 2 : 0; i < w; i += bw) {
      const tone = random() < 0.25 ? 4 : random() < 0.2 ? 2 : 3;
      wall.rect(i, j, bw - 1, bh - 1, ramp[tone]);
      wall.rect(i, j, bw - 1, 1, ramp[4]).rect(i + bw - 2, j + 1, 1, bh - 2, ramp[2]);
      if (random() < 0.35) wall.rect(i + 2 + random() * bw * 0.4, j + 2, bw * 0.3, 1, ramp[2]);
      wall.rect(i, j + bh - 1, bw, 1, ramp[1]).rect(i + bw - 1, j, 1, bh, ramp[1]);
    }
  c.draw(wall, x, y);
}

/** A flat-roofed house of light stone. */
export function house(c: Canvas, x: number, y: number, w: number, h: number, seed: number, lit = false, ramp = C.stone) {
  stones(c, x, y - h, w, h, Math.max(6, w / 6), Math.max(4, h / 8), seed, ramp);
  c.rect(x + w * 0.72, y - h, w * 0.28, h, null as Color);
  const side = new Canvas(c.w, c.h);
  stones(side, x + w * 0.72, y - h, w * 0.28, h, Math.max(6, w / 6), Math.max(4, h / 8), seed + 1, [ramp[0], ramp[0], ramp[1], ramp[2], ramp[2]]);
  c.draw(side, 0, 0);
  c.rect(x - 2, y - h - 3, w + 4, 4, ramp[4]).rect(x - 2, y - h + 1, w + 4, 1, ramp[1]);
  const door = lit ? '#FFD977' : ramp[0];
  c.rect(x + w * 0.26, y - h * 0.5, w * 0.2, h * 0.5, C.wood[0]).rect(x + w * 0.26 + 1, y - h * 0.5 + 1, w * 0.2 - 2, h * 0.5 - 1, door);
  c.rect(x + w * 0.52, y - h * 0.68, w * 0.12, h * 0.16, C.wood[0]).rect(x + w * 0.52 + 1, y - h * 0.68 + 1, w * 0.12 - 2, h * 0.16 - 2, door);
}

export function rock(c: Canvas, x: number, y: number, w: number, h: number, seed = 1, ramp = C.stone) {
  const r = randomFrom(seed);
  const r2 = new Canvas(c.w, c.h);
  r2.poly([[x - w / 2, y], [x - w * 0.42, y - h * 0.6], [x - w * 0.15, y - h], [x + w * 0.25, y - h * 0.9], [x + w * 0.48, y - h * 0.45], [x + w / 2, y]], ramp[2]);
  r2.on([ramp[2]], (p) => {
    p.poly([[x - w * 0.42, y - h * 0.6], [x - w * 0.15, y - h], [x + w * 0.25, y - h * 0.9], [x - w * 0.05, y - h * 0.55]], ramp[4]);
    p.poly([[x + w * 0.1, y - h * 0.55], [x + w * 0.25, y - h], [x + w / 2, y - h * 0.4], [x + w / 2, y], [x + w * 0.15, y]], ramp[1]);
    for (let i = 0; i < 4; i++) p.rect(x - w * 0.3 + r() * w * 0.5, y - r() * h * 0.5, 3, 1, ramp[3]);
  });
  c.draw(r2.outline(ramp[0]), 0, 0);
}

/** Standing barley: stalks in several tones, ears on top. */
export function barley(c: Canvas, x0: number, x1: number, y: number, h: number, seed: number, sway = 0) {
  const random = randomFrom(seed);
  c.rect(x0, y - h * 0.62, x1 - x0, h * 0.62, C.barley[1]);
  for (let x = x0; x < x1; x += 1.4) {
    const top = y - h * (0.72 + random() * 0.3);
    const lean = Math.round(sway * (0.5 + random()));
    c.line(x, y, x + lean, top + 4, C.barley[1 + Math.floor(random() * 3)]);
    c.rect(x + lean, top, 2, 4, C.barley[random() < 0.5 ? 3 : 4]).px(x + lean + 1, top + 3, C.barley[1]);
  }
  for (let x = x0; x < x1; x += 5) if (random() < 0.5) c.line(x, y, x, y - h * 0.4, C.barley[0]);
}

export function reeds(c: Canvas, x0: number, x1: number, y: number, h: number, seed: number, sway = 0) {
  const random = randomFrom(seed);
  for (let x = x0; x < x1; x += 2) {
    const top = y - h * (0.6 + random() * 0.4);
    const lean = (random() - 0.5) * 8 + sway;
    c.line(x, y, x + lean, top, C.green[1 + Math.floor(random() * 3)], random() < 0.4 ? 2 : 1);
    if (random() < 0.3) c.rect(x + lean - 1, top - 5, 3, 7, C.wood[2]).rect(x + lean - 1, top - 5, 1, 6, C.wood[3]);
  }
}

export function water(c: Canvas, y0: number, y1: number, seed: number, ramp = C.sky, shift = 0) {
  const random = randomFrom(seed);
  c.rect(0, y0, c.w, y1 - y0, ramp[1]);
  for (let i = 0; i < c.w * (y1 - y0) * 0.035; i++) {
    const y = y0 + random() * (y1 - y0);
    const deep = (y - y0) / (y1 - y0);
    c.rect(((random() * c.w + shift * (1 + deep)) % (c.w + 20)) - 10, y, 4 + random() * (5 + deep * 12), 1, ramp[random() < 0.45 ? 2 : random() < 0.75 ? 0 : 3]);
  }
}

/** A clay jar in one colour, for dark shapes. */
export function jarOf(c: Canvas, x: number, y: number, color: string) {
  c.ellipse(x, y, 4, 5, color).rect(x - 2, y - 7, 5, 3, color).rect(x - 3, y - 8, 7, 1, color);
}
