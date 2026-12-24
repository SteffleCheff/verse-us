import Phaser from 'phaser';
import { saved } from './storage.ts';
import { HEIGHT, UI, WIDTH } from './palette.ts';
import type { Difficulty } from './game.ts';
import type { Stick } from './input.ts';

type Scene = Phaser.Scene;
export type TextStyle = 'name' | 'text' | 'small';

/** Jersey has no Russian letters, so Russian uses Tiny5 for everything. */
const styles: Record<TextStyle, { font: string; size: number; russianSize: number }> = {
  name: { font: 'Jersey 20', size: 34, russianSize: 34 },
  text: { font: 'Jersey 15', size: 27, russianSize: 27 },
  small: { font: 'Jersey 10', size: 22, russianSize: 20 },
};

const fontFiles = import.meta.glob<string>('./fonts/*.ttf', { eager: true, query: '?url', import: 'default' });
const families: Record<string, string> = {
  'jersey-10-400': 'Jersey 10',
  'jersey-15-400': 'Jersey 15',
  'jersey-20-400': 'Jersey 20',
  'tiny5-variable': 'Tiny5',
};

export async function loadFonts() {
  await Promise.all(
    Object.entries(fontFiles).map(async ([path, url]) => {
      const family = families[path.slice('./fonts/'.length, -'.ttf'.length)];
      document.fonts.add(await new FontFace(family, `url("${url}")`).load());
    }),
  );
}

export interface LabelOptions {
  color?: string;
  /** The text wraps at this width and shrinks if a word or the height does not fit. */
  width?: number;
  height?: number;
  size?: number;
  align?: 'left' | 'center';
  russian?: boolean;
}

/** Text that always fits: long translations get smaller instead of being cut off. */
export function label(scene: Scene, x: number, y: number, text: string, style: TextStyle, options: LabelOptions = {}) {
  const { font, size, russianSize } = styles[style];
  const russian = options.russian ?? saved.language === 'ru';
  let pixels = options.size ?? (russian ? russianSize : size);
  if (saved.bigText && options.width) pixels = Math.round(pixels * 1.2);
  const object = scene.add.text(Math.round(x), Math.round(y), text, {
    // A family name that ends in a number is only valid in quotes.
    fontFamily: `"${russian ? 'Tiny5' : font}"`,
    fontSize: pixels,
    color: options.color ?? UI.white,
    align: options.align ?? 'center',
    wordWrap: options.width ? { width: options.width } : undefined,
    padding: { top: 2, bottom: 2 },
  });
  const tooBig = () =>
    (options.width && object.width > options.width + 1) || (options.height && object.height > options.height + 1);
  while (tooBig() && pixels > 14) object.setFontSize(--pixels);
  // Lines of about the same length: no single word is left alone in the last one.
  const lines = object.getWrappedText().length;
  if (options.width && lines > 1) {
    let width = options.width;
    while (width > 100 && object.setWordWrapWidth(width - 16).getWrappedText().length === lines && object.width <= width - 15) width -= 16;
    object.setWordWrapWidth(width);
  }
  return object.setOrigin(options.align === 'left' ? 0 : 0.5, 0.5);
}

/** A large word with a dark outline, straight on the picture without a frame. */
export function bigWord(scene: Scene, x: number, y: number, text: string, size: number, color: string = UI.white) {
  return scene.add
    .text(x, y, text, { fontFamily: saved.language === 'ru' ? '"Tiny5"' : '"Jersey 20"', fontSize: size, color, stroke: '#160906', strokeThickness: 6 })
    .setOrigin(0.5);
}

/** Fills a rectangle whose corners are cut in square steps, as in the pixel frames of the cards. */
function stepped(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, cut: number, step: number) {
  for (let i = 0; i < cut; i += step) {
    g.fillRect(x + cut - i, y + i, w - 2 * (cut - i), step);
    g.fillRect(x + cut - i, y + h - i - step, w - 2 * (cut - i), step);
  }
  g.fillRect(x, y + cut, w, h - 2 * cut);
}

export interface PanelOptions {
  fill?: number;
  border?: number;
  cut?: number;
  alpha?: number;
  shadow?: boolean;
}

/** The blue frame of cards, buttons and text boxes. x and y are the centre. */
export function drawPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, options: PanelOptions = {}) {
  const { fill = UI.card, border = UI.border, cut = 12, alpha = 1, shadow = true } = options;
  const left = Math.round(x - w / 2);
  const top = Math.round(y - h / 2);
  const layer = (color: number, inset: number, opacity = alpha) => {
    g.fillStyle(color, opacity);
    stepped(g, left + inset, top + inset, w - 2 * inset, h - 2 * inset, Math.max(2, cut - (inset >> 1)), 2);
  };
  if (shadow) {
    g.fillStyle(0x000000, 0.3);
    stepped(g, left + 5, top + 6, w, h, cut, 2);
  }
  layer(UI.dark, 0);
  layer(border, 2);
  // The light comes from the top left: a pale line on the upper edge.
  g.fillStyle(UI.edge, alpha).fillRect(left + cut + 2, top + 2, w - 2 * cut - 4, 2);
  layer(UI.navy, 5);
  layer(fill, 7);
}

export function panel(scene: Scene, x: number, y: number, w: number, h: number, options?: PanelOptions) {
  const g = scene.add.graphics();
  drawPanel(g, x, y, w, h, options);
  return g;
}

/** A round cabinet button: A is red, B is yellow. The letter is there too, so colour is not the only sign. */
export function roundButton(scene: Scene, x: number, y: number, button: 'a' | 'b', radius = 16) {
  const g = scene.add.graphics();
  const cap = scene.add.container(0, 0);
  const color = button === 'a' ? UI.red : UI.yellow;
  g.fillStyle(UI.dark).fillCircle(0, 3, radius + 2);
  const top = scene.add.graphics();
  top.fillStyle(UI.dark).fillCircle(0, 0, radius + 1);
  top.fillStyle(color).fillCircle(0, 0, radius - 1);
  top.fillStyle(0xffffff, 0.35).fillRect(-radius / 2, -radius * 0.7, radius * 0.7, 3);
  const letter = label(scene, 1, 0, button.toUpperCase(), 'name', {
    color: button === 'a' ? '#FFFFFF' : '#3A2503',
    size: Math.round(radius * 1.5),
    russian: false,
  });
  cap.add([top, letter]);
  const whole = scene.add.container(x, y, [g, cap]);
  return Object.assign(whole, { press: (down: boolean) => cap.setY(down ? 3 : 0).setScale(down ? 0.94 : 1) });
}

/** The drawn stick of the demo screen. */
export function drawnStick(scene: Scene, x: number, y: number) {
  const base = scene.add.graphics();
  base.fillStyle(UI.dark).fillEllipse(0, 14, 50, 24);
  base.fillStyle(0x3b4a7a).fillEllipse(0, 11, 44, 19);
  const shaft = scene.add.graphics();
  const ball = scene.add.graphics();
  ball.fillStyle(UI.dark).fillCircle(0, 0, 13);
  ball.fillStyle(UI.red).fillCircle(0, 0, 11);
  ball.fillStyle(0xffffff, 0.45).fillRect(-6, -7, 6, 4);
  const whole = scene.add.container(x, y, [base, shaft, ball]);
  const show = (stick: Pick<Stick, 'x' | 'y'>) => {
    ball.setPosition(stick.x * 13, -13 + stick.y * 9);
    shaft.clear().lineStyle(6, 0xaab6d8).lineBetween(0, 9, ball.x, ball.y);
  };
  show({ x: 0, y: 0 });
  return Object.assign(whole, { show });
}

/** A button with its frame, such as "B Zurück". */
export function buttonBar(scene: Scene, x: number, y: number, button: 'a' | 'b', text: string, width = 200) {
  const frame = panel(scene, 0, 0, width, 44, { cut: 8 });
  const round = roundButton(scene, -width / 2 + 28, -1, button, 13);
  const words = label(scene, 16, 0, text, 'text', { width: width - 66, height: 34 });
  return scene.add.container(x, y, [frame, round, words]);
}

const SHEEP: Record<Difficulty, number> = { leicht: 1, mittel: 2, schwer: 3 };

/** One sheep for easy, two for medium, three for hard. */
export function difficultySheep(scene: Scene, x: number, y: number, difficulty: Difficulty) {
  const count = SHEEP[difficulty];
  const row = scene.add.container(x, y);
  for (let i = 0; i < count; i++) row.add(scene.add.image(i * 32, 0, 'core/sheep-sign').setScale(2));
  return row;
}

export function starRow(scene: Scene, x: number, y: number, earned: number, scale = 2, gap = 30) {
  const row = scene.add.container(x, y);
  for (let i = 0; i < 3; i++) row.add(scene.add.image((i - 1) * gap, 0, 'core/star', i < earned ? 0 : 1).setScale(scale));
  return row;
}

/** Fades to black, then starts the next scene. */
export function go(scene: Scene, next: string, data: object = {}) {
  if (scene.data.get('leaving')) return;
  scene.data.set('leaving', true);
  scene.cameras.main.fadeOut(180, 0, 0, 0);
  // The old screen still runs for one more frame, so only arrive() ends the leaving.
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(next, data));
}

export function arrive(scene: Scene) {
  scene.data.set('leaving', false);
  scene.cameras.main.fadeIn(200, 0, 0, 0);
}

export const leaving = (scene: Scene) => Boolean(scene.data.get('leaving'));

/** The sunny landscape with slow clouds, behind title, language choice and carousel. */
export function landscape(scene: Scene) {
  scene.add.image(WIDTH / 2, HEIGHT / 2, 'core/background').setDisplaySize(WIDTH, HEIGHT).setDepth(-1000);
}
