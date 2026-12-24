import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PNG } from 'pngjs';

export type Color = string | null;
type Point = [number, number];

/** Colour ramps from dark to light, measured in the picture that sets the style. */
export const C = {
  line: '#160906',
  skin: ['#58220E', '#825640', '#F39453', '#ECBF85'],
  blue: ['#06205A', '#093277', '#255BA8', '#4C86D0'],
  linen: ['#7E6C69', '#C4A89B', '#E9E6DC', '#FBF9F2'],
  wood: ['#33150A', '#68341B', '#975129', '#BB6D35', '#DCAE7E'],
  barley: ['#693B20', '#D28216', '#FBBD28', '#FCDA4F', '#FAE881'],
  stone: ['#3B3C58', '#655C75', '#B8896F', '#F6C38D', '#F8DDAE'],
  sky: ['#0149A9', '#0C7DE5', '#57B9F2', '#ABD0F9'],
  green: ['#123A1C', '#1F5C24', '#3B8A2E', '#6DB33F', '#A5D65A'],
  red: ['#4F1111', '#8C1F1C', '#C43A2B', '#E8705A'],
  purple: ['#2D1540', '#4E2A6B', '#74469A', '#A07BC4'],
  brown: ['#2F190D', '#5A3318', '#85522A', '#B07A45'],
  teal: ['#0B3B40', '#14626A', '#2B8F94', '#66C2BF'],
  olive: ['#2C3312', '#4E5A20', '#7A8733', '#A9B45A'],
  gray: ['#3A3A46', '#6B6B7A', '#A2A2AE', '#D5D5DA'],
  gold: ['#7A4A10', '#C98A1B', '#F6CF55', '#FFF0A0'],
  night: ['#0A1030', '#141F55', '#26377E', '#4A5CA8'],
};

export function randomFrom(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** A tiny pixel painter: hard edges only, no smoothing. */
export class Canvas {
  readonly pixels: Color[];
  readonly w: number;
  readonly h: number;

  constructor(w: number, h: number, fill: Color = null) {
    this.w = w;
    this.h = h;
    this.pixels = new Array(w * h).fill(fill);
  }

  get(x: number, y: number): Color {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.pixels[Math.floor(y) * this.w + Math.floor(x)];
  }

  px(x: number, y: number, color: Color) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.pixels[y * this.w + x] = color;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, color: Color) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, color);
    return this;
  }

  line(x1: number, y1: number, x2: number, y2: number, color: Color, thick = 1) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x1 + ((x2 - x1) * i) / steps - (thick - 1) / 2);
      const y = Math.round(y1 + ((y2 - y1) * i) / steps - (thick - 1) / 2);
      this.rect(x, y, thick, thick, color);
    }
    return this;
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: Color) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.2)) ** 2 + ((y - cy) / (ry + 0.2)) ** 2 <= 1) this.px(x, y, color);
    return this;
  }

  poly(points: Point[], color: Color) {
    const ys = points.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const hits: number[] = [];
      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];
        const at = y + 0.5;
        if (y1 <= at !== y2 <= at) hits.push(x1 + ((at - y1) / (y2 - y1)) * (x2 - x1));
      });
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2)
        for (let x = Math.round(hits[i]); x < Math.round(hits[i + 1]); x++) this.px(x, y, color);
    }
    return this;
  }

  /** Changes colour only where something is painted already: for light, shadow and folds. */
  on(mask: Color[], paint: (c: Canvas) => void) {
    const layer = new Canvas(this.w, this.h);
    paint(layer);
    layer.pixels.forEach((color, i) => {
      if (color && mask.includes(this.pixels[i])) this.pixels[i] = color;
    });
    return this;
  }

  /** Dark outline around everything that is painted. */
  outline(color: Color = C.line) {
    const edge: number[] = [];
    this.pixels.forEach((own, i) => {
      if (own) return;
      const x = i % this.w;
      const y = Math.floor(i / this.w);
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) edge.push(i);
    });
    edge.forEach((i) => (this.pixels[i] = color));
    return this;
  }

  draw(other: Canvas, x: number, y: number, flip = false) {
    for (let j = 0; j < other.h; j++)
      for (let i = 0; i < other.w; i++) {
        const color = other.pixels[j * other.w + (flip ? other.w - 1 - i : i)];
        if (color) this.px(x + i, y + j, color);
      }
    return this;
  }

  /** A picture written as text: one letter for one pixel. */
  text(rows: string[], colors: Record<string, Color>, x = 0, y = 0) {
    rows.forEach((row, j) =>
      [...row].forEach((letter, i) => {
        if (letter !== '.' && letter !== ' ') this.px(x + i, y + j, colors[letter] ?? '#FF00FF');
      }),
    );
    return this;
  }

  copy() {
    return new Canvas(this.w, this.h).draw(this, 0, 0);
  }

  /** The same picture darker (below 1) or mixed toward a colour. */
  tint(color: string, amount: number) {
    const to = rgb(color);
    this.pixels.forEach((own, i) => {
      if (own) this.pixels[i] = hex(rgb(own).map((v, k) => v + (to[k] - v) * amount));
    });
    return this;
  }

  save(path: string) {
    const png = new PNG({ width: this.w, height: this.h });
    this.pixels.forEach((color, i) => {
      if (!color) return;
      const [r, g, b] = rgb(color);
      png.data.set([r, g, b, 255], i * 4);
    });
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, PNG.sync.write(png));
  }
}

const rgb = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const hex = (values: number[]) => '#' + values.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** Puts frames beside each other and saves them as "name.WxH.png". */
export function saveSheet(folder: string, name: string, frames: Canvas[]) {
  const { w, h } = frames[0];
  const sheet = new Canvas(w * frames.length, h);
  frames.forEach((frame, i) => sheet.draw(frame, i * w, 0));
  sheet.save(`${folder}/${name}.${w}x${h}.png`);
}

/** Puts card frames below each other: a card that moves. A final card from someone else stays as it is. */
export function saveCard(mission: string, frames: Canvas[]) {
  if (JSON.parse(readFileSync(`src/missions/${mission}/mission.json`, 'utf8')).artStatus === 'final') return;
  const { w, h } = frames[0];
  const strip = new Canvas(w, h * frames.length);
  frames.forEach((frame, i) => strip.draw(frame, 0, i * h));
  strip.save(`src/missions/${mission}/art/card.png`);
}
